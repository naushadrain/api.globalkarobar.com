import { model, Schema } from 'mongoose';
import {
  IMainInvoiceController,
  IProductInventory,
  IWalkInCustomer,
  IProductSample,
  ICart,
  IOrderStatus
} from '../../types/inventory/transaction.types';
import constants from '../../constants';

const productListSchema = new Schema<IProductInventory>({
  product: {type: Schema.Types.ObjectId, ref: constants.DB.PRODUCT, required: false},
  brand: {type: Schema.Types.ObjectId, ref: constants.DB.PRODUCT, required: false},
  batchNo: { type: String, required: false },
  size: { type: String, required: false },
  color: { type: String, required: false },
  mrpRate: { type: Number, required: false },
  quantity: { type: Number, required: false },
  totalAmount: { type: Number, required: false },
  payableAmount: { type: Number, required: false },
  batch: {
    type: Schema.Types.ObjectId,
    ref: constants.DB.INVENTORY,
    required: false,
  },
});

const transactionSchema = new Schema<IMainInvoiceController>(
  {
    // organization: {type: Schema.Types.ObjectId, ref: constants.DB.ORGANIZATION, required: false},
    date: { type: String, required: false },
    vatNo: { type: String, required: false },
    invoiceNo: { type: String, required: false },
    predefinedBillNo: { type: String, required: false },
    billingAgainst: {
      type: Schema.Types.ObjectId,
      ref: constants.DB.USER,
      required: false,
    },
    category: {
      type: String,
      enum: constants.TRANSACTIONTYPE,
      default: 'SALE',
      required: false,
    },
    cartId :{ type: String, required: false },
    productList: [productListSchema],
    remarks: {
      type: String,
      default: '',
      required: false,
    },
    totalAmount: { type: Number, required: false },
    discount: { type: Number, required: false },
    tax: { type: Number, required: false },
    payableAmount: { type: Number, required: false },
    transactionNo: { type: String, required: false },
    transactionImage: { type: String, required: false },
    paymentMethod: {
      type: String,
      enum: constants.PAYMENTMETHOD,
      default: 'COD',
      required: false,
    },
    paymentStatus: {
      type: String,
      enum: constants.PAYMENTSTATUS,
      default: 'PENDING',
      required: false,
    },
    bank: {
      type: Schema.Types.ObjectId,
      required: false,
      ref: constants.DB.BANK,
    },
    deliveryStatus :{
      type: String,
      enum: constants.DELIVERYSTATUS,
      default: 'PENDING',
      required: false,
    },
    deliveredBy : { type: Schema.Types.ObjectId, ref: constants.DB.USER },
    isVatApplied: { type: Boolean, required: false, default: true },
    isActive: { type: Boolean, required: false, default: true },
    isCouponApplied: { type: Boolean, required: false, default: false },

    coupon: { type: String, required: false },
    createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
    updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  },
  {
    timestamps: true,
  }
);


const productSchema = new Schema<IProductSample>({
  product: {type: Schema.Types.ObjectId, ref: constants.DB.PRODUCT, required: false},
  size: { type: String, required: false },
  color: { type: String, required: false },
  quantity: { type: Number, required: false, default: 0 },
  purchaseRate: { type: Number, required: false, default: 0 },
  totalAmount: { type: Number, required: false, default: 0 },
  batch: {
    type: Schema.Types.ObjectId,
    ref: constants.DB.INVENTORY,
    required: false,
  },
});

const orderSchema = new Schema<IOrderStatus>({
  organization: {type: Schema.Types.ObjectId, ref: constants.DB.ORGANIZATION, required: false},
  product: {type: Schema.Types.ObjectId, ref: constants.DB.PRODUCT, required: false},
  user: {type: Schema.Types.ObjectId, ref: constants.DB.USER, required: false},
  date: { type: String, required: false },
  orderID: { type: String, required: false },
  size: { type: String, required: false },
  color: { type: String, required: false },
  transactionImage: { type: String, required: false },
  quantity: { type: Number, required: false, default: 0 },
  mrpRate: { type: Number, required: false , default: 0},
  totalAmount: { type: Number, required: false, default: 0 },
  payableAmount: { type: Number, required: false, default: 0 },
  paymentStatus: {
      type: String,
      enum: constants.PAYMENTSTATUS,
      default: 'PENDING',
      required: false,
    },
  paymentMethod: {
      type: String,
      enum: constants.PAYMENTMETHOD,
      default: 'COD',
      required: false,
    },
  deliveryStatus :{
      type: String,
      enum: constants.DELIVERYSTATUS,
      default: 'PENDING',
      required: false,
    },
  remark:{ type: String, required: false },
  deliveredBy : { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  isCouponApplied: { type: Boolean, required: false, default: false },
  coupon: { type: String, required: false },
  
},
  {
    timestamps: true,
  }
);


const cartSchema = new Schema<ICart>(
  {
    user: {type: Schema.Types.ObjectId, ref: constants.DB.USER, required: false},
    productList: [productSchema],
    totalAmount: { type: Number, required: false, default: 0 },
    isActive: { type: Boolean, required: false, default: true },

    createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
    updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  },
  {
    timestamps: true,
  }
);


const ProductTransaction = model<IMainInvoiceController>(
  constants.DB.TRANSACTION,
  transactionSchema
);

const CartModel = model<ICart>(
  constants.DB.CART,
  cartSchema
);

const OrderModel = model<IOrderStatus>(
  constants.DB.ORDER,
  orderSchema
);

export { 
  ProductTransaction,
  CartModel,
  OrderModel
};
