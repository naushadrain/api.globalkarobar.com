import { model, Schema } from "mongoose";
import { IMessage, IConversation } from "../../types/message/message.types";
import constants from "../../constants";

const messageSchema = new Schema<IMessage>(
  {
    senderId: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
    receiverId: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
    type: {
      type: String,
      enum: ["text", "audio", "video"],
      required: true,
      default: "text",
    },
    message: { type: String, required: false },
    files: [{ type: String, required: false }], 
    callDetails: {
      duration: { type: Number, required: false }, 
      status: {
        type: String,
        enum: ["ONGOING", "MISSED", "ENDED"],
        required: false,
      },
    },
    seen:{type:Boolean,default:false},
    seenBy:[{type:Schema.Types.ObjectId, ref:constants.DB.USER}],
    seenAt:{type: Date},
    conversationId: {type: Schema.Types.ObjectId, ref: constants.DB.CONVERSATION },
    createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
    updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  },
  {
    timestamps: true,
  }
);

const conversationSchema = new Schema<IConversation>(
  {
    participants: [{ type: Schema.Types.ObjectId, ref: constants.DB.USER }],
    messages: [{ type: Schema.Types.ObjectId, ref: constants.DB.MESSAGE }],
    callStatus: {
      type: String,
      enum: ["INACTIVE", "RINGING", "ONGOING", "ENDED"],
      default: "INACTIVE",
    },
      admin:{
        type:Schema.Types.ObjectId,
          ref: constants.DB.USER,
      },
      groupName: {
        type: String,
      },
      groupAvatar: [{
        type: String,
      }],
      isGroup:{type:Boolean,default:false},
    createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
    updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  },
  {
    timestamps: true,
  }
);

export const MessageModel = model<IMessage>(
  constants.DB.MESSAGE,
  messageSchema
);

export const ConversationModel = model<IConversation>(
  constants.DB.CONVERSATION,
  conversationSchema
);
