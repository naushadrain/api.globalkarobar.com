import { Types } from "mongoose";
import {IGeneralSystemFields} from "../common/systemInfo.types"

export interface IAboutUs extends IGeneralSystemFields {
  category: string;
  title: string;
  content: string;
  imageUrl?: string;
}

export interface IFooterLinks extends IGeneralSystemFields {
  facebookLink?: string;
  twitterLink?: string;
  instagramLink?: string;
  youtubeLink?: string;
}

export interface INewsLetter extends IGeneralSystemFields {
  email: string;
}


export interface IContactus extends IGeneralSystemFields {
  email: string;
  name: string;
  address: string;
  contact: number;
  subject: string;
  message: string;
}


