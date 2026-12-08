import { Server, Socket } from "socket.io";
import http from "http";
import express, { Application } from "express";
import Logger from "../../utils/logUtils";
import { MessageModel } from "../model/message/message.model";
import { User } from "../model/common/user.model";

// Initialize express app and HTTP server
const app: Application = express();
const server: http.Server = http.createServer(app);

// Track active calls
const activeCalls: Record<string, {
  participants: string[],
  type: 'audio' | 'video'
}> = {};

// Track active group calls
const activeGroupCalls: Record<string, {
  participants: string[],
  roomId: string,
  callerId: string,
  offer?: RTCSessionDescriptionInit
}> = {};

// Create a new Socket.IO server instance with CORS settings
const io: Server = new Server(server, {
  cors: {
    origin: ["*"],
    methods: ["GET", "POST"],
  },
});

// Mapping of user IDs to their corresponding socket IDs
const userSocketMap: Record<string, string> = {};

// Utility function to get the receiver's socket ID
export const getReceiverSocketId = (receiverId: string): string | undefined => {
  return userSocketMap[receiverId];
};

// On new socket connection
io.on("connection", (socket: Socket) => {
  Logger.info(`🟢 User connected: ${socket.id}`);
  // Extract userId from query params
  const userId = socket.handshake.query.userId as string | undefined;

  if (userId && userId !== "undefined") {
    userSocketMap[userId] = socket.id;
  }

  // User registration
  socket.on("register", (registeredUserId: string) => {
    if (registeredUserId && registeredUserId !== "undefined") {
      userSocketMap[registeredUserId] = socket.id;
      Logger.info(`User registered: ${registeredUserId} with socket ${socket.id}`);
    }
  });

  // Emit updated list of online users
  io.emit("getOnlineUsers", Object.keys(userSocketMap));

  // Handle typing events
  socket.on("typing", ({ receiverId, conversationId }: { receiverId: string; conversationId: string }) => {
    const receiverSocketId = getReceiverSocketId(receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("typing", {
        senderId: userId,
        conversationId
      });
    }
  });

  // Handle stop typing events
  socket.on("stopTyping", ({ receiverId, conversationId }: { receiverId: string; conversationId: string }) => {
    const receiverSocketId = getReceiverSocketId(receiverId);
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("stopTyping", {
        senderId: userId,
        conversationId
      });
    }
  });

  socket.on("markAsSeen", async ({ messageIds, conversationId, senderId }: {
    messageIds: string[];
    conversationId: string;
    senderId: string
  }) => {
    try {
      await MessageModel.updateMany(
          { _id: { $in: messageIds } },
          { $set: { seen: true, seenAt: new Date() } }
      );

      // Notify the sender that their messages were seen
      const senderSocketId = getReceiverSocketId(senderId);
      if (senderSocketId) {
        io.to(senderSocketId).emit("messagesSeen", {
          messageIds,
          conversationId,
          seenBy: userId,
          seenAt: new Date()
        });
      }
    } catch (error) {
      Logger.error("Error marking messages as seen:", error);
    }
  });

  // WebRTC Call Handling

  // Call initiation
  socket.on("callUser", async ({ receiverId, callType, conversationId, offer }: {
    receiverId: string;
    callType: 'audio' | 'video';
    conversationId: string;
    offer: RTCSessionDescriptionInit;
  }) => {
    if (!userId) return;

    const receiverSocketId = getReceiverSocketId(receiverId);
    if (!receiverSocketId) {
      // User is offline
      socket.emit("callResponse", { status: "failed", message: "User is offline" });
      return;
    }

    // Create a unique call ID
    const callId = `${conversationId}-${Date.now()}`;

    // Store call information
    activeCalls[callId] = {
      participants: [userId, receiverId],
      type: callType
    };
    const user = await User.findById(userId);
    let callerName='';
    if(user?.commonInfo?.personalInfo?.fullName){
      callerName = user.commonInfo.personalInfo.fullName
    }
    // Emit call request to receiver
    io.to(receiverSocketId).emit("incomingCall", {
      callId,
      callerId: userId,
      callerName:callerName,
      callerSocketId: socket.id,
      callType,
      conversationId,
      offer
    });

    Logger.info(`Call initiated: ${callId} from ${userId} to ${receiverId}`);
  });

  // Call acceptance
  socket.on("answerCall", ({ callId, callerId, answer }: {
    callId: string;
    callerId: string;
    answer: RTCSessionDescriptionInit;
  }) => {
    if (!userId) return;

    const callerSocketId = getReceiverSocketId(callerId);

    if (callerSocketId) {
      io.to(callerSocketId).emit("callAccepted", {
        callId,
        acceptedBy: userId,
        answer
      });

      Logger.info(`Call accepted: ${callId} by ${userId}`);
    }
  });

  // ICE candidate exchange
  socket.on("iceCandidate", ({ targetId, candidate, callId }: {
    targetId: string;
    candidate: RTCIceCandidateInit;
    callId: string;
  }) => {
    const targetSocketId = getReceiverSocketId(targetId);

    if (targetSocketId) {
      io.to(targetSocketId).emit("iceCandidate", {
        from: userId,
        candidate,
        callId
      });
    }
  });

  // Call rejection
  socket.on("rejectCall", ({ callId, callerId }: { callId: string; callerId: string }) => {
    if (!userId) return;

    const callerSocketId = getReceiverSocketId(callerId);

    if (callerSocketId) {
      io.to(callerSocketId).emit("callRejected", {
        callId,
        rejectedBy: userId
      });

      // Clean up call information
      delete activeCalls[callId];

      Logger.info(`Call rejected: ${callId} by ${userId}`);
    }
  });

  // End call
  socket.on("endCall", ({ callId }: { callId: string }) => {
    if (!userId || !callId || !activeCalls[callId]) return;

    const call = activeCalls[callId];

    // Notify all participants except the one ending the call
    call.participants.forEach(participantId => {
      if (participantId !== userId) {
        const participantSocketId = getReceiverSocketId(participantId);
        if (participantSocketId) {
          io.to(participantSocketId).emit("callEnded", {
            callId,
            endedBy: userId
          });
        }
      }
    });

    // Clean up call information
    delete activeCalls[callId];

    Logger.info(`Call ended: ${callId} by ${userId}`);
  });

  // Group Call Features

  // Initiate a group call
  socket.on("initiateGroupCall", ({ roomId, participants, callerId, offer }: {
    roomId: string;
    participants: string[];
    callerId: string;
    offer: RTCSessionDescriptionInit;
  }) => {
    if (!userId) return;

    Logger.info(`Group call initiated: ${roomId} by ${callerId} with ${participants.length} participants`);

    // Store the group call details
    activeGroupCalls[roomId] = {
      participants: [...participants, callerId], // Include the caller
      roomId,
      callerId,
      offer
    };

    // Notify all participants about the incoming group call
    participants.forEach(participantId => {
      const participantSocketId = getReceiverSocketId(participantId);
      if (participantSocketId) {
        io.to(participantSocketId).emit("groupCallInitiated", {
          roomId,
          callerId,
          offer,
          participants: activeGroupCalls[roomId].participants
        });
      }
    });

    // Send current participants list to the caller
    socket.emit("groupCallParticipants", {
      roomId,
      participants: activeGroupCalls[roomId].participants
    });
  });

  // Join a group call
  socket.on("joinGroupCall", ({ roomId, answer, userId: joiningUserId }: {
    roomId: string;
    answer: RTCSessionDescriptionInit;
    userId: string;
  }) => {
    if (!joiningUserId || !roomId || !activeGroupCalls[roomId]) return;

    Logger.info(`User ${joiningUserId} joined group call: ${roomId}`);

    // Add user to participants if not already there
    if (!activeGroupCalls[roomId].participants.includes(joiningUserId)) {
      activeGroupCalls[roomId].participants.push(joiningUserId);
    }

    // Notify all participants about the new joiner
    activeGroupCalls[roomId].participants.forEach(participantId => {
      if (participantId !== joiningUserId) {
        const participantSocketId = getReceiverSocketId(participantId);
        if (participantSocketId) {
          io.to(participantSocketId).emit("groupCallJoined", {
            roomId,
            userId: joiningUserId,
            answer
          });
        }
      }
    });

    // Send updated participants list to everyone
    activeGroupCalls[roomId].participants.forEach(participantId => {
      const participantSocketId = getReceiverSocketId(participantId);
      if (participantSocketId) {
        io.to(participantSocketId).emit("groupCallParticipants", {
          roomId,
          participants: activeGroupCalls[roomId].participants
        });
      }
    });
  });

  // Group call ICE candidate exchange
  socket.on("groupCallIceCandidate", ({ roomId, targetId, candidate }: {
    roomId: string;
    targetId: string;
    candidate: RTCIceCandidateInit;
  }) => {
    if (!userId || !roomId || !activeGroupCalls[roomId]) return;

    // In a group call, we may need to relay the ICE candidate to a specific target
    // or to all participants depending on the WebRTC topology
    if (targetId) {
      // If targetId is specified, send only to that participant
      const targetSocketId = getReceiverSocketId(targetId);
      if (targetSocketId) {
        io.to(targetSocketId).emit("groupCallIceCandidate", {
          roomId,
          senderId: userId,
          candidate
        });
      }
    } else {
      // Otherwise, broadcast to all participants except sender
      activeGroupCalls[roomId].participants.forEach(participantId => {
        if (participantId !== userId) {
          const participantSocketId = getReceiverSocketId(participantId);
          if (participantSocketId) {
            io.to(participantSocketId).emit("groupCallIceCandidate", {
              roomId,
              senderId: userId,
              candidate
            });
          }
        }
      });
    }
  });

  // Handle offer for specific participant in group call (for mesh topology)
  socket.on("groupCallOffer", ({ roomId, targetId, offer }: {
    roomId: string;
    targetId: string;
    offer: RTCSessionDescriptionInit;
  }) => {
    if (!userId || !roomId || !activeGroupCalls[roomId]) return;

    const targetSocketId = getReceiverSocketId(targetId);
    if (targetSocketId) {
      io.to(targetSocketId).emit("groupCallOffer", {
        roomId,
        senderId: userId,
        offer
      });
    }
  });

  // Handle answer for specific participant in group call
  socket.on("groupCallAnswer", ({ roomId, targetId, answer }: {
    roomId: string;
    targetId: string;
    answer: RTCSessionDescriptionInit;
  }) => {
    if (!userId || !roomId || !activeGroupCalls[roomId]) return;

    const targetSocketId = getReceiverSocketId(targetId);
    if (targetSocketId) {
      io.to(targetSocketId).emit("groupCallAnswer", {
        roomId,
        senderId: userId,
        answer
      });
    }
  });

  // Leave a group call
  socket.on("leaveGroupCall", ({ roomId, userId: leavingUserId }: { roomId: string; userId: string }) => {
    if (!leavingUserId || !roomId || !activeGroupCalls[roomId]) return;

    Logger.info(`User ${leavingUserId} left group call: ${roomId}`);

    // Remove user from participants
    activeGroupCalls[roomId].participants = activeGroupCalls[roomId].participants.filter(
        id => id !== leavingUserId
    );

    // Notify remaining participants that user has left
    activeGroupCalls[roomId].participants.forEach(participantId => {
      const participantSocketId = getReceiverSocketId(participantId);
      if (participantSocketId) {
        io.to(participantSocketId).emit("groupCallLeft", {
          roomId,
          userId: leavingUserId
        });

        // Send updated participants list
        io.to(participantSocketId).emit("groupCallParticipants", {
          roomId,
          participants: activeGroupCalls[roomId].participants
        });
      }
    });

    // If no participants remain, clean up the group call
    if (activeGroupCalls[roomId].participants.length === 0) {
      delete activeGroupCalls[roomId];
      Logger.info(`Group call ended: ${roomId} (no participants remaining)`);
    }
  });

  // Handle disconnection
  socket.on("disconnect", () => {
    Logger.info(`🔴 User disconnected: ${socket.id}`);
    if (userId) {
      // Check if user was in any group calls and remove them
      Object.keys(activeGroupCalls).forEach(roomId => {
        if (activeGroupCalls[roomId].participants.includes(userId)) {
          // Remove user from participants
          activeGroupCalls[roomId].participants = activeGroupCalls[roomId].participants.filter(
              id => id !== userId
          );

          // Notify remaining participants that user has left
          activeGroupCalls[roomId].participants.forEach(participantId => {
            const participantSocketId = getReceiverSocketId(participantId);
            if (participantSocketId) {
              io.to(participantSocketId).emit("groupCallLeft", {
                roomId,
                userId
              });

              // Send updated participants list
              io.to(participantSocketId).emit("groupCallParticipants", {
                roomId,
                participants: activeGroupCalls[roomId].participants
              });
            }
          });

          // If no participants remain, clean up the group call
          if (activeGroupCalls[roomId].participants.length === 0) {
            delete activeGroupCalls[roomId];
            Logger.info(`Group call ended: ${roomId} (no participants remaining)`);
          }
        }
      });

      delete userSocketMap[userId];
    }
    io.emit("getOnlineUsers", Object.keys(userSocketMap));
  });

  // Handle socket errors
  socket.on("error", (err: Error) => {
    Logger.error("⚠️ Socket error:", err);
  });
});

export { app, io, server };