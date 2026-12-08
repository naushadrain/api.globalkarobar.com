import { Types, Document } from "mongoose";

export interface IConversation extends Document {
  _id: Types.ObjectId;
  participants: Types.ObjectId[];
  messages: string[];
  callStatus: string;
  createdBy: Types.ObjectId;
  isGroup: boolean;
  groupName: string;

  admin:Types.ObjectId;
  groupAvatar: [String];
  updatedBy: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ICallDetails {
  duration: string;
  status: string;
}

export interface IMessage {
  _id: Types.ObjectId;
  conversationId: Types.ObjectId;
  senderId: Types.ObjectId;
  receiverId: Types.ObjectId;
  message: string;
  type: string;
  callDetails: ICallDetails;
  files: string[];
  seen: boolean;
  seenAt?: Date;
  seenBy: [Types.ObjectId];
  createdBy: Types.ObjectId;
  updatedBy: Types.ObjectId;
}
