import { Types } from 'mongoose';
import {IGeneralSystemFields} from "../common/systemInfo.types"

export interface IProductInventory {
  product?: Types.ObjectId;
  brand?: Types.ObjectId;
  batch?: Types.ObjectId;
  size?: string;
  color?: string;
  batchNo?: string;
  packageNo?: string;
  manufacturedDate: string;
  expiryDate: string;
  storageLocation: string;
  purchaseRate: number;
  mrpRate: number;
  totalAmount?: number;
  discount?: number;
  tax?: number;
  payableAmount: number;
  quantity?: number;
  batches?: Types.ObjectId[];
}

export interface IOrderStatus {
  organization?: Types.ObjectId;
  deliveredBy?: Types.ObjectId;
  user: Types.ObjectId;
  product?: Types.ObjectId;
  date?: string;
  orderID?: string;
  size?: string;
  color?: string;
  transactionImage?: string;
  quantity?: number;
  mrpRate: number;
  totalAmount?: number;
  payableAmount?: number;
  discount?: number;
  tax?: number;
  paymentStatus?: string;
  paymentMethod?: string;
  deliveryStatus?: string;
  remark?: string;
  isCouponApplied?: boolean;
  coupon?: string;
}


export interface IProductSample {
  product?: Types.ObjectId;
  brand?: Types.ObjectId;
  batch?: Types.ObjectId;
  size: string;
  color: string;
  purchaseRate: number;
  totalAmount?: number;
  quantity?: number;
  paymentMethod: string;
  paymentStatus: string;
  deliveryStatus: string;
}
export interface IWalkInCustomer {
  name?: string;
  contact?: string;
  address?: string;
}

export interface IMainInvoiceController extends IGeneralSystemFields {
  inventoryFor: string;
  organization?: Types.ObjectId;
  cartId: string;
  date: string;
  vatNo?: string;
  invoiceNo: string;
  type?:string;
  predefinedBillNo: string;
  purchasedBy?: Types.ObjectId;
  billingAgainst?: Types.ObjectId;
  category: string;
  walkInCustomer?: IWalkInCustomer;
  productList: IProductInventory[];
  totalAmount: number;
  discount: number;
  tax: number;
  payableAmount: number;
  transactionNo: string;
  transactionImage: string;
  paymentMethod: string;
  paymentStatus: string;
  deliveryStatus: string;
  bank?: Types.ObjectId;
  deliveredBy?: Types.ObjectId;
  coupon?: string;
  remarks: string;
  isVatApplied: boolean;
  isCouponApplied: boolean;
}

export interface ICart extends IGeneralSystemFields {
  user?: Types.ObjectId;
  orderNo: string;
  type: string;
  requestType: string;
  requestNo: string;
  productList: IProductSample[];
  totalAmount: number;
  remarks: string;
  status: string;
}

export interface IQuotationOrder extends IGeneralSystemFields {
  purchaseFor: string;
  date: string;
  orderNo: string;
  productList: IProductSample[];
  totalAmount: number;
  discount: number;
  tax: number;
  grandTotal: number;
  remarks: string;
  status: string;
}
