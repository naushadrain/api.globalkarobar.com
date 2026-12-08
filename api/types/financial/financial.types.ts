import { Types } from "mongoose";
import {IGeneralSystemFields} from "../common/systemInfo.types";

export interface IFinancialTransaction extends IGeneralSystemFields {
  date: string;
  linkedUser?: Types.ObjectId;
  paymentMethod: string;
  accCode: string;
  accDescription: string;
  paymentStatus?: string;
  balanceAgainst?: Types.ObjectId;
  txdCategory: string;
  remark: string;
  txdAmount: number;
  totalBalance: number;
  bank?: Types.ObjectId;
  transactionNo?: string;
  voucherStatus?: string;
}

export interface IBankDetails extends IGeneralSystemFields {
  bankName: string;
  bankBranch: string;
  accountHolderName: string;
  accountNumber: string;
  registeredNumber: string;
  bankQR: string;
}

export interface IBankingTransaction extends IGeneralSystemFields {
  bank?: Types.ObjectId;
  linkedUser?: Types.ObjectId;
  accCode: string;
  accDescription: string;
  date: string;
  transactionNo?: string;
  transactionType: string;
  transactionAmount: number;
  openingBalance: number;
  closingBalance: number;
  remark: string;
}

export interface IIncomeStatement extends IGeneralSystemFields{
  date: string;
  organization?: Types.ObjectId;
  linkedUser?: Types.ObjectId;
  accCode: string;
  accDescription: string;
  balanceAgainst: Types.ObjectId;
  category: string;
  remark: string;
  txdAmount: number;
}
