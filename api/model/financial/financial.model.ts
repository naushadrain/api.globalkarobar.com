import { model, Schema } from "mongoose";
import { 
  IFinancialTransaction, 
  IIncomeStatement, 
  IBankDetails, 
  IBankingTransaction 
} from "../../types/financial/financial.types";
import constants from "../../constants";

const bankDetails = new Schema<IBankDetails>({
  bankName:{type:String, required:false},
  bankBranch:{type:String, required:false},
  accountHolderName:{type:String, required:false},
  accountNumber:{type:String, required:false},
  registeredNumber:{type:String, required:false},
  bankQR:{type:String, required:false},
  isActive:{type:Boolean, required:false},
  createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
},
{
  timestamps: true,
}
);

const bankTransactionSchema = new Schema<IBankingTransaction>({
  bank:{type:Schema.Types.ObjectId, required:false, ref:constants.DB.BANK},
  linkedUser: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  accCode: { type: String, required: false },
  accDescription: { type: String, required: false },
  date:{type:String, required:false},
  transactionNo:{type:String, required:false},
  transactionType:{type:String, required:false},
  transactionAmount:{type:Number, required:false},
  openingBalance:{type:Number, required:false},
  closingBalance:{type:Number, required:false},
  remark: { type: String, reqred:false },
  createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
},  
{
  timestamps: true,
}
);

const financialTransactionSchema = new Schema<IFinancialTransaction>({
    date: { type: String, required: false },
    linkedUser: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
    paymentMethod:{ type: String, enum:constants.PAYMENTMETHOD,default:"CASH",  required: false  },
    accCode: { type: String, required: false },
    accDescription: { type: String, required: false },
    balanceAgainst: { type: Schema.Types.ObjectId,  ref: constants.DB.USER, required: false },
    txdCategory:{
      type: String,
       required: false,
       enum:["CREDIT", "DEBIT"],
      },
    remark: { type: String, required: false },
    txdAmount:{type: Number, required: false},
    totalBalance:{type: Number, required: false},
    bank:{type:Schema.Types.ObjectId, required:false, ref:constants.DB.BANK},
    transactionNo:{type:String, required:false},
    createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
    updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  },
  {
      timestamps: true,
  }
  );

const balanceSheetSchema = new Schema<IFinancialTransaction>({
    date: { type: String, required: false },
    linkedUser: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
    paymentMethod:{ type: String, enum:constants.PAYMENTMETHOD,default:"CASH",  required: false  },
    accCode: { type: String, required: false },
    accDescription: { type: String, required: false },
    balanceAgainst: { type: Schema.Types.ObjectId,  ref: constants.DB.USER, required: false },
    txdCategory:{
      type: String,
       required: false,
       enum:["CREDIT", "DEBIT"],
      },
    remark: { type: String, required: false },
    txdAmount:{type: Number, required: false},
    totalBalance:{type: Number, required: false},
    bank:{type:Schema.Types.ObjectId, required:false, ref:constants.DB.BANK},
    transactionNo:{type:String, required:false},

    createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
    updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  },
  {timestamps: true,}
  );

const incomeStatementSchema = new Schema<IIncomeStatement>({
    date: { type: String, required: false },
    linkedUser: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
    accCode: { type: String, required: false },
    accDescription: { type: String, required: false },
    balanceAgainst: { type: Schema.Types.ObjectId,  ref: constants.DB.USER, required: false },
    category:{
      type: String,
       required: false,
       enum:["PROFIT", "LOSS"],
      },
    txdAmount:{type: Number, required: false},
    remark: { type: String, required: false },

    createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
    updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  },
  {timestamps: true,}
  );

  const TransactionModel = model<IFinancialTransaction>(constants.DB.FINANCIALTRANSACTION, financialTransactionSchema);
  const BalanceSheetModel = model<IFinancialTransaction>(constants.DB.BALANCESHEET, balanceSheetSchema);
  const IncomeStatementModel = model<IIncomeStatement>(constants.DB.INCOMESTATEMENT, incomeStatementSchema);
  const BankModel = model<IBankDetails>(constants.DB.BANK, bankDetails);
  const BankingTransaction = model<IBankingTransaction>(constants.DB.BANKTRANSACTION, bankTransactionSchema);

   export{
    BankModel,
    TransactionModel,
    BalanceSheetModel,
    IncomeStatementModel,
    BankingTransaction
   }
