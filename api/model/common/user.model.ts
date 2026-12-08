import mongoose, { Schema, Model } from "mongoose";
import {
  ICommonInfo,
  IUser,
  IDocument,
  IIdentityInfo,
  IBankInfo,
  IFinancialInfo,
} from "../../types/common/user.types";
import constants from "../../constants";
import {
organizationSchema
} from "../../model/common/organization.model"


const commonInfoSchema = new Schema<ICommonInfo>(
  {
    personalInfo: {
      fullName: { type: String, required:false },
      dob: { type: String, required:false },
      nationality: { type: String, required:false },
      gender: {type: Number, required: false},
    },
    contactInfo: {
      shippingAddress:{
        contactNo: { type: String, required:false },
        address: { type: String, required:false },
        city: { type: String, required:false },
        state: { type: String, required:false },
        zip: { type: Number, required:false },
        coordinates: { type: [Number], default: [0, 0] }, 
      },
      residenceAddress:{
        contactNo: { type: String, required:false },
        address: { type: String, required:false },
        city: { type: String, required:false },
        state: { type: String, required:false },
        zip: { type: Number, required:false },
        coordinates: { type: [Number], default: [0, 0] }, 
      }
    }
  },
  { _id: false }
);

const documentsList = new Schema<IDocument>(
  {
    documentType: { type: String, required:false },
    documentNumber: { type: String, required:false },
    documentImages: [{ type: String, required:false }]
  }
);

const IdentityInfoSchema = new Schema<IIdentityInfo>(
  {
    primaryIdNo: { type: String, required:false },
    profileImage: { type: String, required:false },
    identityDocuments:[documentsList]
  },
  { _id: false }
);

const bankDetails = new Schema<IBankInfo>(
  {
    bankName: { type: String, required:false },
    branchName: { type: String, required:false },
    accountNumber: { type: String, required:false },
    accountHolderName: { type: String, required:false },
    IFSCCode: { type: String, required:false },
  },
  { _id: false }
);

const financialSchema = new Schema<IFinancialInfo>(
  {
    clientType: { type: String, required:false },
    salary: { type: Number, required:false },
    taxType: { type: String, required:false },
    taxNo: { type: String, required:false },
    accountDetails:bankDetails
  },
  { _id: false }
);

const UserSchema = new Schema<IUser>({
  organization: { type: Schema.Types.ObjectId, ref: constants.DB.ORGANIZATION, required: false },
  email: {type: String, required: true, unique: true, trim: true, lowercase: true},
  phone: { type: Number, required: false },
  password: { type: String, required: false },
  userId: { type: String, required: false },
  role: {
    type: String,
    enum: constants.ROLEENUM,
    required: true,
  },
  FCMToken: { type: String, required: false },
  financialInfo: financialSchema,
  commonInfo: commonInfoSchema,
  identityInformation: IdentityInfoSchema,
  organizationInformation: organizationSchema,
  remark: { type: String, required: false },
  commissionRate: { type: Number, required: false },

  isSuperAdmin: { type: Boolean, default: false },
  isFeatured: { type: Boolean, default: false },
  isActive: { type: Boolean, default: false },
  isArchived: { type: Boolean, default: false },
  loginAttempts: { type: Number },
  lockUntil: { type: Number },
  passwordChangedAt: { type: Date },
  emailChangedAt: { type: Date },
  verificationToken:{ type: String, required:false },
  verificationTokenExpiresAt: { type: Date, required:false },
  resetPasswordToken: { type: String, required:false },
  resetPasswordTokenExpiresAt: { type: Date, required:false },

  createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
},
{
  timestamps: true,
}
);

UserSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};
export const User: Model<IUser> = mongoose.model<IUser>(
  constants.DB.USER,
  UserSchema
);
export const ArchivedUser: Model<IUser> = mongoose.model<IUser>(
  `Archived_${constants.DB.USER}`,
  UserSchema
);
