import { Types } from "mongoose";
import {IGeneralSystemFields} from "../common/systemInfo.types"

export interface IInquiry extends IGeneralSystemFields {
  organization:Types.ObjectId;
  name: string;
  phone?: string;
  email?: string;
  subject?: string;
  message?: string;
  imageUrl?: string;
  status?: string;
}