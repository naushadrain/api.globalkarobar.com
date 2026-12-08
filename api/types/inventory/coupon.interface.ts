import { Types } from "mongoose";
import {IGeneralSystemFields} from "../common/systemInfo.types"

export interface ICoupon extends IGeneralSystemFields {
  organization:Types.ObjectId;
  code: string;
  discountType: string;
  discountValue?: number;
  maxDiscountAmount?: number;
  minimumPurchase?: number;
  maxUsage?: number;
  usagesCount?: number;
  maxUsagePerUser?: number;
  startDate?: string;
  endDate?: string;
}

export interface ICouponList extends IGeneralSystemFields {
  coupon?: Types.ObjectId;
  user: Types.ObjectId;
  txdId:string;
  date:string;
  maxUsage?: number;
  usagesCount?: number;
}

