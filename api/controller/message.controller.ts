import Logger from "../../utils/logUtils";
import { MessageModel, ConversationModel } from "../model/message/message.model";
import { formatResponse } from "../utilities/formatRes";
import { Response } from "express";
import { getReceiverSocketId, io } from "../utilities/socket";
import {User} from "../model/common/user.model";
import {admin} from "../../config/firebaseAdmin";

export const messageController = {
  create: async (req: any, res: Response) => {
    try {
      const data = req.body as any;
      const {type, callDetails, conversationId, ...requestBody} = data;
      const {receiverId} = req.params;
      const senderId = req.user.id;

      // Handle different message creation scenarios
      let conversation;

      if (conversationId) {
        // If conversationId is provided, use existing conversation (could be group or direct)
        conversation = await ConversationModel.findById(conversationId);

        if (!conversation) {
          return formatResponse(res, 404, false, "Conversation not found");
        }

        // Verify sender is a participant
        if (!conversation.participants.some((p: any) => p.toString() === senderId.toString())) {
          return formatResponse(res, 403, false, "You are not a participant in this conversation");
        }
      } else if (receiverId) {
        // For direct message with receiverId
        conversation = await ConversationModel.findOne({
          participants: {$all: [senderId, receiverId]},
          isGroup: false
        });

        if (!conversation) {
          conversation = await ConversationModel.create({
            participants: [senderId, receiverId],
            isGroup: false,
            messages: [],
            createdBy: senderId,
            updatedBy: senderId,
          });
        }
      } else {
        return formatResponse(res, 400, false, "Either conversationId or receiverId is required");
      }

      // Create new message
      const newMessage = await MessageModel.create({
        ...requestBody,
        senderId,
        type,
        receiverId: conversation.isGroup ? undefined : receiverId,
        conversationId: conversation._id,
        callDetails: type !== "text" ? callDetails : undefined,
        createdBy: senderId,
        // For group chats, initialize seenBy with the sender
        ...(conversation.isGroup && {seenBy: [senderId]}),
      });

      if (newMessage) {
        conversation.messages.push(newMessage._id.toString());
      }

      if (type === "audio" || type === "video") {
        conversation.callStatus = "ONGOING";
      }

      conversation.updatedBy = senderId;
      conversation.updatedAt = new Date();
      await Promise.all([conversation.save(), newMessage.save()]);

      // Socket.io notification
      if (conversation.isGroup) {
        // For group chats, notify all participants except sender
        conversation.participants.forEach((participantId: any) => {
          if (participantId.toString() !== senderId.toString()) {
            const receiverSocketId = getReceiverSocketId(participantId.toString());
            if (receiverSocketId) {
              io.to(receiverSocketId).emit("newMessage", {
                ...newMessage.toObject(),
                conversation: conversation._id
              });
            }
          }
        });
      } else {
        // For direct messages
        const receiverSocketId = getReceiverSocketId(receiverId);
        if (receiverSocketId) {
          io.to(receiverSocketId).emit("newMessage", newMessage);
        }
      }

      // Firebase notification
      try {
        // Get sender's name
        const sender = await User.findById(senderId).select('commonInfo');
        const senderName = sender?.commonInfo?.personalInfo?.fullName || 'Someone';

        // Determine notification body based on message type
        let notificationBody = '';
          notificationBody = requestBody.message?.length > 30
              ? `${requestBody.message.substring(0, 30)}...`
              : requestBody.message;

        const messageData = {
          conversationId: conversation._id.toString(),
          messageId: newMessage._id.toString(),
          senderId: senderId.toString(),
          isGroup: conversation.isGroup ? 'true' : 'false', // Convert to string as Firebase data must be strings
          receiverId: receiverId.toString(),
          type: newMessage.type,
        };

        // For group chat
        if (conversation.isGroup) {
          // Get and notify all participants except sender
          const receiversPromises = conversation.participants
              .filter((p: any) => p.toString() !== senderId.toString())
              .map(async (participantId: any) => {
                const receiver = await User.findById(participantId).select('FCMToken');
                if (receiver?.FCMToken) {
                  const title = conversation.groupName || "Group Chat";
                  const message = {
                    notification: {
                      title: `${title}: ${senderName}`,
                      body: notificationBody,
                    },
                    data: messageData,
                    token: receiver.FCMToken,
                  };
                  return admin.messaging().send(message).catch(err => {
                    Logger.error(`Failed to send notification to ${participantId}:`, err);
                    return null;
                  });
                }
                return null;
              });

          await Promise.all(receiversPromises);
        }
        // For direct message
        else if (receiverId) {
          const receiver = await User.findById(receiverId).select('FCMToken');
          if (receiver?.FCMToken) {
            const message = {
              notification: {
                title: senderName,
                body: notificationBody,
              },
              data: messageData,
              token: receiver.FCMToken,
            };
            console.log(message)
            await admin.messaging().send(message);
          }
        }
      } catch (fcmError) {
        Logger.error("Firebase notification error:", fcmError);
      }

      return formatResponse(res, 201, true, "Message sent", newMessage);
    } catch (error) {
      Logger.error("Message creation error:", error);
      return formatResponse(res, 500, false, "Failed to create message", error);
    }
  },
  updateCallStatus: async (req: any, res: Response) => {
    try {
      const {conversationId, status, duration} = req.body;

      const conversation = await ConversationModel.findById(conversationId);
      if (!conversation) {
        return formatResponse(res, 404, false, "Conversation not found");
      }

      if (status === "ENDED") {
        conversation.callStatus = "INACTIVE";
        await conversation.save();
      }

      const lastMessage = await MessageModel.findOne({conversationId})
          .sort({createdAt: -1})
          .limit(1);

      if (lastMessage && lastMessage.type !== "text") {
        lastMessage.callDetails = {duration, status};
        await lastMessage.save();
      }

      return formatResponse(res, 200, true, "Call status updated");
    } catch (error) {
      Logger.error("Call status update error:", error);
      return formatResponse(res, 500, false, "Failed to update call status", error);
    }
  },
  getAll: async (req: any, res: Response) => {
    try {
      const {limit = "20", page = "1", conversationId, search,userToChatId, ...rest} = req.query;
      const senderId = req.user.id;
      const limitValue = Math.max(parseInt(limit, 10), 1);
      const currentPage = Math.max(parseInt(page, 10), 1);
      const skip = (currentPage - 1) * limitValue;

      const query: any = {};

      if (conversationId) {
        query.conversationId = conversationId;
      }

      Object.keys(rest).forEach((key) => {
        query[key] = rest[key];
      });

      if (search) {
        query.$or = [{message: {$regex: search, $options: "i"}}];
      }
      if(senderId) {
        query.senderId = senderId;
      }
      if(userToChatId){
        query.receiverId = userToChatId;
      }
      const totalData = await MessageModel.countDocuments(query);
      const messages = await MessageModel.find(query)
          .populate('senderId', 'commonInfo.personalInfo.fullName commonInfo.personalInfo.profilePic')
          .sort("-createdAt")
          .skip(skip)
          .limit(limitValue);
      return formatResponse(res, 200, true, "Messages fetched", {
        messages,
        pagination: {
          total: totalData,
          page: currentPage,
          limit: limitValue || totalData,
          pages: limitValue ? Math.ceil(totalData / limitValue) : 1,
        },
      });
    } catch (error) {
      Logger.error("Messages fetch error:", error);
      return formatResponse(res, 500, false, "Failed to fetch messages", error);
    }
  },
  getConversation: async (req: any, res: Response) => {
    try {
      const {userId, conversationId} = req.query
      const currentUserId = req.user.id;

      let conversation;

      if (conversationId) {
        // Get specific conversation by ID
        conversation = await ConversationModel.findById(conversationId)
            .populate({
              path: 'messages',
              options: {sort: {createdAt: 1}},
            })
            .populate('participants', 'commonInfo.personalInfo.fullName commonInfo.personalInfo.profilePic')
            .exec();
        if(!conversation) {
          return formatResponse(res, 404, false, "Conversation not found");
        }
        // Verify user is a participant
        if (!conversation.participants.some((p: any) => p._id.toString() === currentUserId)) {
          return formatResponse(res, 403, false, "You are not a participant in this conversation");
        }
      } else if (userId) {
        // Find direct conversation between two users
        conversation = await ConversationModel.findOne({
          participants: {$all: [currentUserId, userId]},
          isGroup: false
        })
            .populate({
              path: 'messages',
              options: {sort: {createdAt: 1}},
            })
            .populate('participants', 'commonInfo.personalInfo.fullName commonInfo.personalInfo.profilePic')
            .exec();
      } else {
        return formatResponse(res, 400, false, "Either userId or conversationId is required");
      }

      if (!conversation) {
        return formatResponse(res, 200, true, "No conversation found", null);
      }

      // Mark all unread messages as read for current user
      if (conversation.isGroup) {
        // For group chats, update seenBy array for messages not seen by current user
        const unseenMessages = await MessageModel.find({
          conversationId: conversation._id,
          senderId: {$ne: currentUserId},
          seenBy: {$nin: [currentUserId]}
        });

        const updatePromises = unseenMessages.map(msg => {
          msg.seenBy.push(currentUserId);
          return msg.save();
        });

        await Promise.all(updatePromises);
      } else {
        // For direct chats, mark messages as seen
        await MessageModel.updateMany(
            {
              conversationId: conversation._id,
              senderId: {$ne: currentUserId},
              seen: false
            },
            {
              $set: {
                seen: true,
                seenAt: new Date()
              }
            }
        );
      }

      return formatResponse(res, 200, true, "Conversation retrieved successfully", conversation);
    } catch (error) {
      Logger.error("Error retrieving conversation:", error);
      return formatResponse(res, 500, false, "Failed to retrieve conversation", error);
    }
  },
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || "[]");

      const deletionPromises = multiId.map(async (id) => {
        const message = await MessageModel.findById(id);
        if (!message) return null;
        return message.deleteOne();
      });

      const results = await Promise.all(deletionPromises);
      return formatResponse(res, 200, true, `Deleted ${results.filter(Boolean).length} messages`);
    } catch (error) {
      Logger.error("Deletion error:", error);
      return formatResponse(res, 500, false, "Failed to delete messages");
    }
  },
}
