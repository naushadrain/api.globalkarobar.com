import { Types } from "mongoose";

 interface IUserSystemFields {
  isActive?: boolean;
  isSuperAdmin?: boolean;
  isArchived?: boolean;
  loginAttempts?: number;
  lockUntil?: number;
  passwordChangedAt?: Date;
  emailChangedAt?: Date;
  verificationToken?: string;
  verificationTokenExpiresAt?: Date;
  resetPasswordToken?: String;
  resetPasswordTokenExpiresAt?: Date;

  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
}

 interface IGeneralSystemFields {
  isActive?: boolean;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
}

export{
    IUserSystemFields,
    IGeneralSystemFields
}