import { model, Schema } from "mongoose";
import { 
  IExpensesCategory,
  IExpenses,
  IExpensesList
 } from "../../types/financial/expnses.types";
import constants from "../../constants";

const expensesCategorySchema = new Schema<IExpensesCategory>({
  categoryName:{ type: String, required: false },
  details:{ type: String, required: false },
  createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
},
{
  timestamps: true,
}
);

const expensesListSchema = new Schema<IExpensesList>({
  categoryName: { type: Schema.Types.ObjectId, ref: constants.DB.EXPENSESCATEGORY },
  details:{ type: String, required: false },
  amount:{ type: Number, required: false },
});

const expensesDetailsSchema = new Schema<IExpenses>({
    date: { type: String, required: false },
    voucherNo: { type: String, required: false },
    responsiblePerson: { type: Schema.Types.ObjectId, ref: constants.DB.USER, required: false },
    verifiedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER, required: false },
    expensesList:[expensesListSchema],
    totalAmount:{type: Number, required: false},
    discount:{type: Number, required: false},
    tax:{type: Number, required: false},
    payableAmount:{type: Number, required: false},
    transactionNo:{type:String, required:false},
    paymentMethod:{ type: String, enum:constants.PAYMENTMETHOD,default:"CASH",  required: false  },
    paymentStatus:{ type: String, enum:constants.PAYMENTSTATUS,default:"PENDING",  required: false  },
    bank:{type:Schema.Types.ObjectId, required:false, ref:constants.DB.BANK},
    invoiceReceipt: { type: String, required: false },
    remark:{type:String, required:false},
    
    createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
    updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  },
  {
    timestamps: true,
  }
  );

  const ExpensesCategoryModel = model<IExpensesCategory>(constants.DB.EXPENSESCATEGORY, expensesCategorySchema );
  const ExpensesModel = model<IExpenses>(constants.DB.EXPENSES, expensesDetailsSchema);

  export {
    ExpensesCategoryModel,
    ExpensesModel,
  }