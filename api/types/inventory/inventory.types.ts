import { Types } from "mongoose";
import {IGeneralSystemFields} from "../common/systemInfo.types";

export interface IProductCategory extends IGeneralSystemFields {
  organization?: Types.ObjectId;
  parentCategory?: Types.ObjectId;
  name: string;
  slug: string;
  logo: string;
  details: string;
  isDeleted: boolean;
}

export interface IReviewList extends  IGeneralSystemFields {
  product?:Types.ObjectId;
  reviewerRating?: number;
  comment?: string;
}


export interface IProductBrand extends IGeneralSystemFields {
  organization?: Types.ObjectId;
  category?: Types.ObjectId;
  name: string;
  logo: string;
  details: string;
  isDeleted: boolean;
}
export interface ISpecifiation  {
  key: string;
  value: string;
  unit: string;
}
export interface IImages  {
  code: string;
  image: string;
  sizesAvailable: string[];
}
export interface IProduct extends IGeneralSystemFields {
  organization?: Types.ObjectId;
  category?: Types.ObjectId;
  brand?: Types.ObjectId[];
  type: string;
  slug: string;
  productName: string;
  unitOfMeasure?: string;
  sizesAvailable?: string[];
  productCode?: string;
  details: string;
  barcode?: string;
  valiedUpto?: string;
  visitCount?: number;
  stockCount?: number;
  oldRate?: number;
  mrpRate?: number;
  totalSold?: number;
  offer?: number;
  rating?: number;
  totalReviews?: number;
  priceAfterOffer?: number;
  minimumOrderQuantity?: number;
  differenciator: string;
  taxCode?: string;
  hsCode?: string;
  specifications: ISpecifiation[];
  images: string[];
  isDeleted: boolean;
}
export interface IWarehouse extends IGeneralSystemFields {
  organization: Types.ObjectId;
  name: string;
  type: string;
  address: string;
  number: string;
}


export interface IInventory extends IGeneralSystemFields {
  organization: Types.ObjectId;
  product: Types.ObjectId;
  type: string;
  size: string;
  color: string;
  date: string;
  batchNo?: string;
  transaction?: string;
  quantity: number;
  availableQuantity: number;
  reservedQuantity?: number;
  damagedQuantity?: number;
  minimumThreshold?: number;
  purchaseRate?: number;
  mrpRate?: number;
  storageLocation?: string;
  warehouse?: Types.ObjectId;
  expiryDate?: string;
  manufactureDate?: string;
  status?: "Available" | "Reserved" | "Damaged" | "Expired" | "InTransit";
  remarks?: string;
  isDeleted?: boolean;
}