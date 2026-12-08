import { Types } from "mongoose";
import {IGeneralSystemFields} from "../common/systemInfo.types";

export interface IBlogContent {
  contentHeading: string;
  contentSubHeading: string;
  contentDetails: string;
  tags: [string];
  image: [string];
}
export interface ILikedDetails {
  likesCount: number;
  likedBy: [Types.ObjectId];
}
export interface IShareDetails {
  shareCount: number;
  sharedBy: [Types.ObjectId];
}

export interface IComment {
  comment: string;
  user: Types.ObjectId;
}

export interface ICommentDetails {
  commentCount: number;
  comments: IComment[];
}

export interface ISocialLinks {
  facebook?: string;
  messanger?: string;
  instagram?: string;
  whatsapp?: string;
  viber?: string;
  tiktok?: string;
  twitter?: string;
  linkedin?: string;
  snapchat?: string;
  youtube?: string;
  telegram?: string;
  pinterest?: string;
  reddit?: string;
  tumblr?: string;

}

export interface IAuthorDetails {
  name: string;
  profileImage: string;
  designation: string;
  digitalSignature: string;
  about: string;
  socialLinks?: ISocialLinks;
}

export interface IBlog extends IGeneralSystemFields {
  date: string;
  title: string;
  type: string;
  platforms?: ISocialLinks;
  contentDescription?: IBlogContent;
  likeDetails?: ILikedDetails;
  shareDetails?: IShareDetails;
  authorDetails?: IAuthorDetails;
  commentDetails?: ICommentDetails;
  readCount: number;
  author: string;
}
