import { Types } from "mongoose";
import {IGeneralSystemFields} from "../common/systemInfo.types"

// expenses category 
export interface IExpensesCategory extends IGeneralSystemFields{
  categoryName: string;
  details: string;
}

export interface IExpensesList {
  categoryName: Types.ObjectId;
  details: string;
  amount: number;
}

// expenses type 
export interface IExpenses extends IGeneralSystemFields{
  date: string;
  batchNo: string;
  voucherNo: string;
  responsiblePerson: Types.ObjectId;
  verifiedBy: Types.ObjectId;
  expensesList: IExpensesList[];
  totalAmount: number;
  discount: number;
  tax: number;
  payableAmount: number;
  transactionNo: string;
  paymentMethod: string;
  paymentStatus: string;
  invoiceReceipt: string;
  remark: string;
  bank: Types.ObjectId;
}




