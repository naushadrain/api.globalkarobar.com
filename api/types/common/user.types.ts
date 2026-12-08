import { Request } from "express";
import {IUserSystemFields} from "./systemInfo.types"
import {
IOrganization
} from "./organization.types"
import { Types } from "mongoose";
export interface AuthenticatedRequest extends Request {
  user?: Partial<IUser>;
  organization?: string;
}

export interface ICommonInfo {
  personalInfo?: {
    fullName?: string;
    dob?:string;
    nationality?: string;
    gender?: number;
  };
  contactInfo?: {
    shippingAddress?: {
      contactNo?: string;
      address?: string;
      city?: string;
      state?: string;
      zip?: number;
      coordinates?: [number, number];
    };
    residenceAddress?: {
      contactNo?: string;
      address?: string;
      city?: string;
      state?: string;
      zip?: number;
      coordinates?: [number, number];
    };
  };
}

export interface IDocument {
  documentType?: string;
  documentNumber?: string;
  documentImages?: string[];
}

export interface IIdentityInfo {
  primaryIdNo?: string;
  profileImage?: string;
  identityDocuments?: IDocument[];
}

export interface IBankInfo {
  bankName?: string;
  branchName?: string;
  accountNumber?: string;
  accountHolderName?: string;
  IFSCCode?: string;
}

export interface IFinancialInfo {
  clientType?: string;
  taxType?: string;
  taxNo?: string;
  salary?: number;
  accountDetails?: IBankInfo;
}

export type UserRole =   "SUPERADMIN" |"ADMIN"| "MANUFACTURER"|"WHOLESALER"| "RETAILER"|"CUSTOMER" | "IMPORTER";
export interface IUser extends IUserSystemFields {
  organization:  Types.ObjectId;
  email: string;
  password?: string;
  phone?: Number;
  commissionRate?: Number;
  userId?: string;
  role: UserRole;
  FCMToken?: string;
  isFeatured?: boolean;
  commonInfo?: ICommonInfo;
  financialInfo?: IFinancialInfo;
  identityInformation?: IIdentityInfo;
  organizationInformation?: IOrganization;
  remark?: string;
}
