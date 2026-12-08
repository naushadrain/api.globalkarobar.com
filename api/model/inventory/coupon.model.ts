import { model, Schema } from "mongoose";
import { ICoupon, ICouponList } from "../../types/inventory/coupon.interface";
import constants from "../../constants";

const baseOptions = {
  timestamps: true,
  versionKey: false,
};
const couponSchema = new Schema<ICoupon>(
  {
    code: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      unique: true,
      index: true,
    },

    discountValue: {
      type: Number,
      required: true,
      min: 0,
    },

    minimumPurchase: {
      type: Number,
      default: 0,
      min: 0,
    },

    maxUsage: {
      type: Number,
      default: 0,
    },

    usagesCount: {
      type: Number,
      default: 0,
    },

    maxUsagePerUser: {
      type: Number,
      default: 1,
    },

    startDate: {
      type: String,
    },

    endDate: {
      type: String,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: constants.DB.USER,
    },

    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: constants.DB.USER,
    },
  },
  baseOptions
);


const couponList = new Schema<ICouponList>({
  coupon: { type: Schema.Types.ObjectId, ref: constants.DB.COUPON },
  user: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  date: { type: String, required: false },
  txdId: { type: String, required: false },
  usagesCount: {
      type: Number,
      default: 0,
  },
  maxUsage: {
      type: Number,
      default: 0,
  },
  isActive: {
      type: Boolean,
      default: true,
  },
  createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
}, baseOptions);


export const CouponModel = model<ICoupon>(constants.DB.COUPON, couponSchema);
export const CouponList = model<ICouponList>(constants.DB.COUPONLIST, couponList);
