import Logger from "../../utils/logUtils";
import { MessageModel, ConversationModel } from "../model/message/message.model";
import { formatResponse } from "../utilities/formatRes";
import { Response } from "express";
import { getReceiverSocketId, io } from "../utilities/socket";
import { User } from "../model/common/user.model";
import {admin} from "../../config/firebaseAdmin";

const groupChatController = {
    create: async (req: any, res: Response) => {
        try {
            const { groupName, type, participants } = req.body;
            const creatorId = req?.user?.id;
            const user = await User.find({
              role:"SUPERADMIN"
            })
            const superUserId= user?.[0]?._id

            // Create a new group conversation
            const newGroupConversation = await ConversationModel.create({
                participants:[creatorId, superUserId],
                isGroup: true,
                groupName,
                groupAvatar: req.body.groupAvatar || null,
                admin: creatorId,
                messages: [],
                createdBy: creatorId,
                updatedBy: creatorId,
            });

            // Create a system message announcing the group creation
            const systemMessage = await MessageModel.create({
                senderId: creatorId,
                conversationId: newGroupConversation._id,
                type,
                message: `${req.user.commonInfo?.personalInfo?.fullName || 'User'} created this group`,
                createdBy: creatorId,
            });

            // Add the system message to the conversation
            newGroupConversation.messages.push(systemMessage._id as any);
            await newGroupConversation.save();

            // Notify all participants via socket
             for (const participantId of participants) {
                if (participantId !== creatorId) {
                    const socketId = getReceiverSocketId(participantId);
                    if (socketId) {
                        io.to(socketId).emit("newGroupCreated", {
                            conversation: newGroupConversation,
                            message: systemMessage
                        });
                    }

                    // Send push notification to each participant
                    try {
                        const participant = await User.findById(participantId).select('FCMToken commonInfo');
                        if (participant?.FCMToken) {
                            const creatorName = req.user.commonInfo?.personalInfo?.fullName || 'Someone';

                            const message = {
                                notification: {
                                    title: `New Group: ${groupName}`,
                                    body: `${creatorName} added you to a group chat`,
                                },
                                data: {
                                    conversationId: newGroupConversation._id.toString(),
                                    messageId: systemMessage._id.toString(),
                                    type: 'group_created',
                                    senderId: creatorId,
                                    click_action: 'FLUTTER_NOTIFICATION_CLICK',
                                },
                                token: participant.FCMToken,
                            };

                            await admin.messaging().send(message);
                        }
                    } catch (fcmError) {
                        Logger.error("Firebase notification error:", fcmError);
                    }
                }
            }

            return formatResponse(
                res,
                201,
                true,
                "Group created successfully",
                newGroupConversation
            );
        } catch (error) {
            Logger.error("Group creation error:", error);
            return formatResponse(res, 500, false, "Failed to create group", error);
        }
    },
    addParticipants: async (req: any, res: Response) => {
        try {
            const { conversationId,type,  participants } = req.body;
            const userId = req.user.id;

            const conversation = await ConversationModel.findById(conversationId);
            if (!conversation) {
                return formatResponse(res, 404, false, "Group not found");
            }

            // Check if user is admin
            if (!conversation.admin.equals(userId)) {
                return formatResponse(res, 403, false, "Only group admin can add participants");
            }

            // Filter out participants that are already in the group
            const newParticipants = participants.filter(
                (p: any) => !conversation.participants.includes(p)
            );

            if (newParticipants.length === 0) {
                return formatResponse(res, 400, false, "All users are already in the group");
            }

            // Add new participants
            conversation.participants = [...conversation.participants, ...newParticipants];
            await conversation.save();

            // Create a system message
            const systemMessage = await MessageModel.create({
                senderId: userId,
                conversationId: conversationId,
                type,
                message: `${req.user.commonInfo?.personalInfo?.fullName || 'User'} added ${newParticipants.length} participant(s) to the group`,
                createdBy: userId,
            });

            conversation.messages.push(systemMessage._id as any);
            await conversation.save();

            // Notify all participants
            for (const participantId of conversation.participants) {
                const socketId = getReceiverSocketId(participantId.toString());
                if (socketId) {
                    io.to(socketId).emit("participantsAdded", {
                        conversationId,
                        newParticipants,
                        message: systemMessage
                    });
                }

                // Send push notification to new participants
                if (newParticipants.includes(participantId.toString())) {
                    try {
                        const participant = await User.findById(participantId).select('FCMToken commonInfo');
                        if (participant?.FCMToken) {
                            const message = {
                                notification: {
                                    title: `Added to ${conversation.groupName}`,
                                    body: `${req.user.commonInfo?.personalInfo?.fullName || 'Someone'} added you to this group`,
                                },
                                data: {
                                    conversationId: conversation._id.toString(),
                                    messageId: systemMessage._id.toString(),
                                    type: 'added_to_group',
                                    senderId: userId,
                                    click_action: 'FLUTTER_NOTIFICATION_CLICK',
                                },
                                token: participant.FCMToken,
                            };

                            await admin.messaging().send(message);
                        }
                    } catch (fcmError) {
                        Logger.error("Firebase notification error:", fcmError);
                    }
                }
            }

            return formatResponse(
                res,
                200,
                true,
                "Participants added successfully",
                { conversation, addedParticipants: newParticipants }
            );
        } catch (error) {
            Logger.error("Add participants error:", error);
            return formatResponse(res, 500, false, "Failed to add participants", error);
        }
    },
    removeParticipant: async (req: any, res: Response) => {
        try {
            const { conversationId, participantId } = req.body;
            const userId = req.user.id;

            const conversation = await ConversationModel.findById(conversationId);
            if (!conversation) {
                return formatResponse(res, 404, false, "Group not found");
            }

            // Check if user is admin or removing themselves
            if (!conversation.admin.equals(userId) && userId !== participantId) {
                return formatResponse(res, 403, false, "Only group admin can remove other participants");
            }

            // Special handling for admin leaving
            if (conversation.admin.equals(participantId)) {
                // If admin is leaving, assign a new admin
                if (conversation.participants.length > 1) {
                    // Find the next participant who's not the current admin
                    const newAdmin = conversation.participants.find(
                        (p: any) => !p.equals(participantId)
                    );

                    if(newAdmin) {
                        conversation.admin = newAdmin;
                    }
                } else {
                    // If admin is the last person, delete the group
                    await ConversationModel.findByIdAndDelete(conversationId);
                    return formatResponse(res, 200, true, "Group deleted as last member left");
                }
            }

            // Remove the participant
            conversation.participants = conversation.participants.filter(
                (p: any) => !p.equals(participantId)
            );
            await conversation.save();

            // Create system message
            const removedUser = await User.findById(participantId).select('commonInfo');
            const removedUserName = removedUser?.commonInfo?.personalInfo?.fullName || 'User';

            const messageText = userId === participantId
                ? `${removedUserName} left the group`
                : `${req.user.commonInfo?.personalInfo?.fullName || 'User'} removed ${removedUserName}`;

            const systemMessage = await MessageModel.create({
                senderId: userId,
                conversationId: conversationId,
                type: "text",
                message: messageText,
                createdBy: userId,
            });

            conversation.messages.push(systemMessage._id as any);
            await conversation.save();

            // Notify participants
            conversation.participants.forEach((participantId: any) => {
                const socketId = getReceiverSocketId(participantId.toString());
                if (socketId) {
                    io.to(socketId).emit("participantRemoved", {
                        conversationId,
                        removedParticipantId: participantId,
                        message: systemMessage
                    });
                }
            });

            return formatResponse(
                res,
                200,
                true,
                "Participant removed successfully",
                { conversation }
            );
        } catch (error) {
            Logger.error("Remove participant error:", error);
            return formatResponse(res, 500, false, "Failed to remove participant", error);
        }
    },

    update: async (req: any, res: Response) => {
        try {
            const { conversationId } = req.params;
            const { groupName, groupAvatar } = req.body;
            const userId = req.user.id;

            const conversation = await ConversationModel.findById(conversationId);
            if (!conversation) {
                return formatResponse(res, 404, false, "Group not found");
            }

            // Check if user is admin
            if (!conversation.admin.equals(userId)) {
                return formatResponse(res, 403, false, "Only group admin can update group info");
            }

            // Track what changed
            const changes = [];

            if (groupName && groupName !== conversation.groupName) {
                changes.push(`name to "${groupName}"`);
                conversation.groupName = groupName;
            }

            if (groupAvatar && groupAvatar !== conversation.groupAvatar) {
                changes.push("profile picture");
                conversation.groupAvatar = groupAvatar;
            }

            conversation.updatedBy = userId;
            await conversation.save();

            // Create system message if anything changed
            if (changes.length > 0) {
                const systemMessage = await MessageModel.create({
                    senderId: userId,
                    conversationId: conversationId,
                    type: "text",
                    message: `${req.user.commonInfo?.personalInfo?.fullName || 'User'} changed group ${changes.join(" and ")}`,
                    createdBy: userId,
                });

                conversation.messages.push(systemMessage._id as any);
                await conversation.save();

                // Notify participants
                conversation.participants.forEach((participantId: any) => {
                    if (!participantId.equals(userId)) {
                        const socketId = getReceiverSocketId(participantId.toString());
                        if (socketId) {
                            io.to(socketId).emit("groupInfoUpdated", {
                                conversationId,
                                updates: { groupName, groupAvatar },
                                message: systemMessage
                            });
                        }
                    }
                });
            }

            return formatResponse(
                res,
                200,
                true,
                "Group information updated successfully",
                conversation
            );
        } catch (error) {
            Logger.error("Update group info error:", error);
            return formatResponse(res, 500, false, "Failed to update group info", error);
        }
    },

    getAll: async (req: any, res: Response) => {
        try {
            const userId = req.user.id;
            const { limit = "20", page = "1" } = req.query;

            const limitValue = Math.max(parseInt(limit, 10), 1);
            const currentPage = Math.max(parseInt(page, 10), 1);
            const skip = (currentPage - 1) * limitValue;

            // Find all group conversations where user is a participant
            const totalGroups = await ConversationModel.countDocuments({
                participants: userId,
                isGroup: true
            });

            const groups = await ConversationModel.find({
                participants: userId,
                isGroup: true
            })
                .populate('participants', 'commonInfo.personalInfo.fullName identityInformation.profileImage')
                .populate('admin', 'commonInfo.personalInfo.fullName ')
                .populate({
                    path: 'messages',
                    options: { sort: { createdAt: -1 }, limit: 1 } // Get latest message
                })
                .sort({ updatedAt: -1 })
                .skip(skip)
                .limit(limitValue);

            return formatResponse(res, 200, true, "Groups fetched successfully", {
                groups,
                pagination: {
                    total: totalGroups,
                    page: currentPage,
                    limit: limitValue,
                    pages: Math.ceil(totalGroups / limitValue),
                },
            });
        } catch (error) {
            Logger.error("Get groups error:", error);
            return formatResponse(res, 500, false, "Failed to fetch groups", error);
        }
    },
    delete: async (req: any, res: Response) => {
        const { id } = req.params;
        const deletedGroup = await ConversationModel.findByIdAndDelete(id);
        if (!deletedGroup) {
            return formatResponse(res, 404, false, "Group not found");
        }
        return formatResponse(res, 200, true, "Group deleted");
    }
};

export { groupChatController };