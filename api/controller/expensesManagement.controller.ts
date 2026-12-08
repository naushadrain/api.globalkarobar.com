import Logger from "../../utils/logUtils";
import { formatResponse } from "../utilities/formatRes";
import { Response } from "express";
import { 
  IExpenses,
  IExpensesCategory,
 } from "../types/financial/expnses.types";
import { 
  IFinancialTransaction, 
} from "../types/financial/financial.types";
import {
  ExpensesCategoryModel,
  ExpensesModel
} from "../model/financial/expenses.model";
import {createFinancialTransaction} from "./financial.controller"
import { getNextSequence } from "../utilities/batchCreater";

const expensesCategoryController = {
  create: async (req: any, res: Response) => {
    try {
      const data = req.body as IExpensesCategory;
      const {  ...requestData } = data;
      const userId = req.user?.id

      const result = await ExpensesCategoryModel.create({
        ...requestData,
        createdBy: userId,
      });

      return formatResponse(
        res,
        201,
        true,
        "Expenses Category Created",
        result
      );
    } catch (error) {
      Logger.error("Expenses Category Creation error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to Create Expenses Category",
        error
      );
    }
  },
  getAll: async (req: any, res: Response) => {
    try {
      const { limit = "20", page = "1", search, ...rest } = req.query;
      const limittt = Math.max(parseInt(limit, 10), 1); 
      const currentPage = Math.max(parseInt(page, 10), 1); 
      const skip = (currentPage - 1) * limittt;        
      const query: any = {};
        Object.keys(rest).forEach((key) => {
            query[key] = rest[key];
        });

      if (search) {
        query.$or = [
          { categoryName: { $regex: search, $options: "i" } },
          { details: { $regex: search, $options: "i" } },
        ];
      }
      const totalData = await ExpensesCategoryModel.countDocuments(query);
      const result = await ExpensesCategoryModel.find(query)
        .sort("-createdAt")
        .skip(skip)
        .limit(limittt);

        const response = {
          expensescategories: result,
          pagination: {
            total:totalData,
            page: currentPage,
            limit: limittt || totalData,
            pages: limittt ? Math.ceil(totalData / limittt) : 1,
          },
        };

      return formatResponse(
        res,
        200,
        true,
        "Expenses Category fetched",
        response
      );
    } catch (error) {
      Logger.error("Expenses Category fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Expenses Category",
        error
      );
    }
  },
  getById: async (req: any, res: Response) => {
    try {
      const result = await ExpensesCategoryModel.findById(
        req.params.id
      )
      if (!result)
        return formatResponse(res, 404, false, "Expenses Category not found");

      return formatResponse(
        res,
        200,
        true,
        "Expenses Category fetched",
        result
      );
    } catch (error) {
      Logger.error("Expenses Category fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Expenses Category",
        error
      );
    }
  },
  update: async (req: any, res: Response) => {
    try {
      const {  ...updateData } = req.body;
      const userId = req.user?.id

        const oldData = await ExpensesCategoryModel.findById(req.params.id);
        if (!oldData) {
          formatResponse(res, 404, false, "Expenses Category Not Found");
          return;
        }
   
      const result = await ExpensesCategoryModel.findByIdAndUpdate(
        req.params.id,
        {
          $set: {
            ...updateData,
            updatedBy:userId
          },
        },
        {
          new: true,
        }
      );

      if (!result)
        return formatResponse(res, 404, false, "Expenses Category not found");

      return formatResponse(
        res,
        200,
        true,
        "Expenses Category updated",
        result
      );
    } catch (error) {
      Logger.error("Expenses Category update error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to update Expenses Category",
        error
      );
    }
  },
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const ids: string[] = Array.isArray(id) ? id : JSON.parse(id || "[]");
  
      if (!Array.isArray(ids) || ids.length === 0) {
        return formatResponse(res, 400, false, "No valid IDs provided for deletion.");
      }
  
      const deletionResults = await Promise.all(
        ids.map(async (categoryId) => {
          try {
            const category = await ExpensesCategoryModel.findById(categoryId);
            if (!category) {
              console.warn(`Allergy ID ${categoryId} not found.`);
              return null;
            }
            // Delete the data itself
            await category.deleteOne();
            return categoryId;
          } catch (err) {
            Logger.warn(`Failed to delete category with ID ${categoryId}:`, err);
            return null;
          }
        })
      );
  
      const successfulDeletions = deletionResults.filter(Boolean);
  
      return formatResponse(
        res,
        200,
        true,
        `Successfully deleted ${successfulDeletions.length} item(s).`
      );
    } catch (error) {
      Logger.error("Bulk deletion failed:", error);
      return formatResponse(res, 500, false, "An error occurred during deletion.");
    }
  }
};

const expensesController = {
  create: async (req: any, res: Response) => {
    try {
      const data = req.body as IExpenses;
      const {expensesList, discount=0, tax=0, ...requestData } = data;
      const userId = req.user?.id
      if (!Array.isArray(expensesList) || expensesList.length === 0) {
        return formatResponse(res, 400, false, "Expenses list must contain at least one item.");
      }
      const nextSeq = await getNextSequence("voucher_no");
      const newNumber = nextSeq.toString().padStart(7, "0");
      const voucherNo = `${"VOUCHER-"}${newNumber}`;
        
      const totalAmount = expensesList.reduce((sum, prod) => sum + (prod.amount || 0), 0);
      const balanceAfterDiscount = totalAmount * (1 - Number(discount) / 100);
      const payableAmount = balanceAfterDiscount * (1 + Number(tax) / 100);

      const result = await ExpensesModel.create({
        ...requestData,
        totalAmount,
        voucherNo,
        expensesList,
        payableAmount,
        createdBy:userId,
      });

      if (requestData.paymentStatus === "PAID") {
              const transactionData: IFinancialTransaction = {
                date: requestData.date,
                paymentMethod: requestData.paymentMethod,
                accCode:"",
                accDescription: "",
                balanceAgainst: requestData.responsiblePerson,
                txdCategory: "DEBIT",
                remark: `Payment Voucher Created Against ${requestData.responsiblePerson} on ${requestData.date}`,
                txdAmount: payableAmount,
                bank: requestData.bank,
                transactionNo: requestData.transactionNo,
                totalBalance: 0,
                createdBy: userId,
                updatedBy: userId,
              };
          await createFinancialTransaction(transactionData);
      }

      return formatResponse(
        res,
        201,
        true,
        "Expenses Details Created",
        result
      );
    } catch (error) {
      Logger.error("Expenses Details Creation error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to Create Expenses Details",
        error
      );
    }
  },
  getAll: async (req: any, res: Response) => {
    try {
      const { limit = "20", page = "1", search, ...rest } = req.query;
      const limittt = Math.max(parseInt(limit, 10), 1); 
      const currentPage = Math.max(parseInt(page, 10), 1); 
      const skip = (currentPage - 1) * limittt;          
      const query: any = {};
        Object.keys(rest).forEach((key) => {
            query[key] = rest[key];
        });

      if (search) {
        query.$or = [
          { allergyName: { $regex: search, $options: "i" } },
          { details: { $regex: search, $options: "i" } },
        ];
      }
      const totalData = await ExpensesModel.countDocuments(query);
      const result = await ExpensesModel.find(query)
        .sort("-createdAt")
        .select("-invoiceReceipt")
        .populate("expensesList.categoryName")
        .populate("responsiblePerson", "email role commonInfo")
        .populate("bank", "bankName bankBranch accountHolderName accountNumber")
        .skip(skip)
        .limit(limittt);

        const response = {
          expenses: result,
          pagination: {
            total:totalData,
            page: currentPage,
            limit: limittt || totalData,
            pages: limittt ? Math.ceil(totalData / limittt) : 1,
          },
        };

      return formatResponse(
        res,
        200,
        true,
        "Expenses Details fetched",
        response
      );
    } catch (error) {
      Logger.error("Expenses Details fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Expenses Details",
        error
      );
    }
  },
  getById: async (req: any, res: Response) => {
    try {
      const result = await ExpensesModel.findById(
        req.params.id
      )
      .populate("expensesList.categoryName")
      .populate("responsiblePerson", "email role commonInfo")
      .populate("bank", "bankName bankBranch accountHolderName accountNumber")

      if (!result)
        return formatResponse(res, 404, false, "Expenses Details not found");

      return formatResponse(
        res,
        200,
        true,
        "Expenses Details fetched",
        result
      );
    } catch (error) {
      Logger.error("Expenses Details fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Expenses Details",
        error
      );
    }
  },
  update: async (req: any, res: Response) => {
   try {
    const { expensesList = [], discount, tax, ...updateData } = req.body;
    const userId = req.user?.id;

    const existingData = await ExpensesModel.findById(req.params.id);
    if (!existingData) {
      return formatResponse(res, 404, false, "Expenses details not found");
    }

    if (!Array.isArray(expensesList)) {
      return formatResponse(res, 400, false, "Invalid expenses list");
    }

    const totalAmount = expensesList.length
      ? expensesList.reduce((sum, item) => sum + (item.totalAmount || 0), 0)
      : existingData.totalAmount;

    const actualDiscount = typeof discount === "number" ? discount : existingData.discount || 0;
    const actualTax = typeof tax === "number" ? tax : existingData.tax || 0;

    const balanceAfterDiscount = totalAmount * (1 - actualDiscount / 100);
    const payableAmount = balanceAfterDiscount * (1 + actualTax / 100);

    const updatedExpenses = await ExpensesModel.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          ...updateData,
          totalAmount,
          payableAmount,
          tax: actualTax,
          discount: actualDiscount,
          expensesList: expensesList.length ? expensesList : existingData.expensesList,
          updatedBy: userId,
        },
      },
      { new: true }
    );

    if (!updatedExpenses) {
      return formatResponse(res, 404, false, "Failed to update expenses details");
    }
          if (updatedExpenses.paymentStatus === "PAID") {
              const transactionData: IFinancialTransaction = {
                date: updatedExpenses.date,
                paymentMethod: updatedExpenses.paymentMethod,
                accCode: "",
                accDescription: "",
                balanceAgainst: updatedExpenses.responsiblePerson,
                txdCategory: "DEBIT",
                remark: `Payment Voucher Created Against ${updatedExpenses.responsiblePerson} on ${updatedExpenses.date}`,
                txdAmount: payableAmount,
                bank: updatedExpenses.bank,
                transactionNo: updatedExpenses.transactionNo,
                totalBalance: 0,
                createdBy: userId,
                updatedBy: userId,
              };
          await createFinancialTransaction(transactionData);
      }

    return formatResponse(res, 200, true, "Expenses details updated", updatedExpenses);

  } catch (error) {
    Logger.error("Expenses update error:", error);
    return formatResponse(res, 500, false, "Internal server error", error);
  }
  },
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const ids: string[] = Array.isArray(id) ? id : JSON.parse(id || "[]");
  
      if (!Array.isArray(ids) || ids.length === 0) {
        return formatResponse(res, 400, false, "No valid IDs provided for deletion.");
      }
  
      const deletionResults = await Promise.all(
        ids.map(async (categoryId) => {
          try {
            const category = await ExpensesModel.findById(categoryId);
            if (!category) {
              console.warn(`Chronic ID ${categoryId} not found.`);
              return null;
            }
            // Delete the data itself
            await category.deleteOne();
            return categoryId;
          } catch (err) {
            Logger.warn(`Failed to delete category with ID ${categoryId}:`, err);
            return null;
          }
        })
      );
  
      const successfulDeletions = deletionResults.filter(Boolean);
  
      return formatResponse(
        res,
        200,
        true,
        `Successfully deleted ${successfulDeletions.length} item(s).`
      );
    } catch (error) {
      Logger.error("Bulk deletion failed:", error);
      return formatResponse(res, 500, false, "An error occurred during deletion.");
    }
  }
};

export { 
  expensesCategoryController, 
  expensesController
};
