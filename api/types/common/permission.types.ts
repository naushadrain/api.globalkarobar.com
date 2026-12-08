import { Document, Types } from "mongoose";
import { IUser } from "./user.types";
import {IGeneralSystemFields} from "./systemInfo.types"

export interface IRole extends IGeneralSystemFields {
  role: string;
  details: string;
}

export type Module = {
  name: string;
  permissionKey: number;
  permissions: number;
  subModule: ISubmodule[];
};

export type ISubmodule = {
  name: string;
  permissionKey: number;
  permissions: number;
};
export interface IMap {
  [key: string]: string[];
}
export interface IPermission extends Document {
  restaurant: Partial<IPermission> | Types.ObjectId;
  user: Partial<IUser> | Types.ObjectId;
  module: Module[];
  subModule: ISubmodule[];
  permissions: number;
}