import Logger from "../../utils/logUtils";
import { 
  TransactionModel, 
  BalanceSheetModel, 
  IncomeStatementModel,
  BankModel,
  BankingTransaction
} from "../model/financial/financial.model";
import { formatResponse } from "../utilities/formatRes";
import { Response } from "express";
import { 
  IFinancialTransaction, 
  IIncomeStatement ,
  IBankDetails,
  IBankingTransaction
} from "../types/financial/financial.types";
import { uploadBase64Image } from "../utilities/rustfsHandler";

const bankController = {
  create: async (req: any, res: Response) => {
    try {
      const data = req.body as IBankDetails;
      const { ...bankData } = data;  
       let profileImage = null;
          if (bankData?.bankQR) {
            const uploadResult = await uploadBase64Image(bankData?.bankQR);
            profileImage = uploadResult.url;
        }

      const result = await BankModel.create({
        ...bankData,
        bankQR: profileImage,
        createdBy: req.user?.id,
      });

      return formatResponse(res, 201, true, 'Successfully Created', result);
    } catch (error) {
      Logger.error('Bank creation error:', error);
      return formatResponse(res, 500, false, 'Failed to create Bank', error);
    }
  },
  getAll: async (req: any, res: Response) => {
    try {
      const { limit = '20', page = '1', search, ...rest } = req.query;
      const limittt = Math.max(parseInt(limit, 10), 1);
      const currentPage = Math.max(parseInt(page, 10), 1);
      const skip = (currentPage - 1) * limittt; 
      const query: any = {};
        Object.keys(rest).forEach((key) => {
            query[key] = rest[key];
        });
      if (search) {
        query.$or = [
          { bankName: { $regex: search, $options: 'i' } },
          { bankBranch: { $regex: search, $options: 'i' } },
          { accountNumber: { $regex: search, $options: 'i' } },
          { registeredNumber: { $regex: search, $options: 'i' } },
          { accountHolderName: { $regex: search, $options: 'i' } },
        ];
      }
      const totalData = await BankModel.countDocuments(query);
      const result = await BankModel.find(query)
        .sort('-createdAt')
        .skip(skip)
        .limit(limittt);

      const response = {
        banks: result,
        pagination: {
          total: totalData,
          page: currentPage,
          limit: limittt || totalData,
          pages: limittt ? Math.ceil(totalData / limittt) : 1,
        },
      };

      return formatResponse(res, 200, true, 'Banks fetched', response);
    } catch (error) {
      Logger.error('Banks fetch error:', error);
      return formatResponse(res, 500, false, 'Failed to fetch banks', error);
    }
  },
  getById: async (req: any, res: Response) => {
    try {
      const result = await BankModel.findById(req.params.id);
      if (!result) return formatResponse(res, 404, false, 'Bank not found');
      return formatResponse(res, 200, true, 'Bank fetched', result);
    } catch (error) {
      Logger.error('Bank fetch error:', error);
      return formatResponse(res, 500, false, 'Failed to fetch Bank', error);
    }
  },
  update: async (req: any, res: Response) => {
    try {
      const { ...updateData } = req.body;
      const oldData = await BankModel.findById(req.params.id);
      if (!oldData) {
        formatResponse(res, 404, false, 'Bank not found');
        return;
      }
      let profileImageLink = oldData?.bankQR || null;
      const newProfileImage =updateData?.bankQR;
        if (
            newProfileImage &&
            typeof newProfileImage === "string" &&
            newProfileImage.startsWith("data:")
          ) {
            const uploadResult = await uploadBase64Image(newProfileImage);
            profileImageLink = uploadResult?.url || profileImageLink;
          }

      const result = await BankModel.findByIdAndUpdate(
        req.params.id,
        {...updateData, bankQR: profileImageLink, updatedBy: req.user?.id },
        {
          new: true,
        }
      );

      if (!result) return formatResponse(res, 404, false, 'Bank not found');

      return formatResponse(res, 200, true, 'Bank updated', result);
    } catch (error) {
      Logger.error('Bank update error:', error);
      return formatResponse(res, 500, false, 'Failed to update Bank', error);
    }
  },
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || '[]');
      const submissionPromises = multiId.map(async (id) => {
        const res = await BankModel.findById(id);
        if (!res) {
          console.warn(`ID ${id} not found.`);
          return null;
        }
        return res.deleteOne();
      });

      const results = await Promise.all(submissionPromises);
      return formatResponse(
        res,
        200,
        true,
        `You have Deleted ${results.filter(Boolean).length} data`
      );
    } catch (error) {
      Logger.error('Deletion error:', error);
      return formatResponse(res, 500, false, 'Failed to delete');
    }
  },
};

const createBankingTransaction = async (data: IBankingTransaction) => {
  const { ...bankTransactionData } = data;
  let previousEntry = await BankingTransaction.findOne({
    bank: bankTransactionData.bank,
  }).sort({ _id: -1 });
  let calculatedRemainingBalance = bankTransactionData.transactionAmount;
  if (previousEntry) {
    calculatedRemainingBalance =
      bankTransactionData.transactionType === 'CREDIT'
        ? previousEntry.closingBalance + bankTransactionData.transactionAmount
        : previousEntry.closingBalance - bankTransactionData.transactionAmount;
  }
  return BankingTransaction.create({
    ...bankTransactionData,
    closingBalance: calculatedRemainingBalance,
  });
};

const bankTransactionController = {
  create: async (req: any, res: Response) => {
    try {
      const {...bankData} = req.body as IBankingTransaction;
      const userId = req.user?.id; 
      const data = {  ...bankData } 
      if (!userId) {
        return formatResponse(res, 401, false, 'Unauthorized');
      }
      const result = await createBankingTransaction(data);
      return formatResponse(
        res,
        201,
        true,
        'Banking Transaction Successfully Created',
        result
      );
    } catch (error) {
      Logger.error('Banking Transaction creation error:', error);
      return formatResponse(
        res,
        500,
        false,
        'Failed to create Banking Transaction',
        error
      );
    }
  },
  getAll: async (req: any, res: Response) => {
    try {
      const {
        limit = '20',
        page = '1',
        search,
        startDate,
        endDate,
        ...rest
      } = req.query;
      const limittt = Math.max(parseInt(limit, 10), 1);
      const currentPage = Math.max(parseInt(page, 10), 1);
      const skip = (currentPage - 1) * limittt; 
      const query: any = {};
        Object.keys(rest).forEach((key) => {
            query[key] = rest[key];
        });

      if (search) {
        query.$or = [
          { transactionNo: { $regex: search, $options: 'i' } },
          { date: { $regex: search, $options: 'i' } },
        ];
      }

      if (startDate && endDate) {
        query.date = {
          $gte: startDate,
          $lte: endDate,
        };
      }

      const totalData = await BankingTransaction.countDocuments(query);
      const result = await BankingTransaction.find(query)
        .populate("linkedUser", "email role commonInfo")
        .populate('bank', 'bankName bankBranch accountHolderName accountNumber')
        .skip(skip)
        .limit(limittt);

      const response = {
        transactions: result,
        pagination: {
          total: totalData,
          page: currentPage,
          limit: limittt || totalData,
          pages: limittt ? Math.ceil(totalData / limittt) : 1,
        },
      };

      return formatResponse(res, 200, true, 'Incomes fetched', response);
    } catch (error) {
      Logger.error('Incomes fetch error:', error);
      return formatResponse(res, 500, false, 'Failed to fetch Incomes', error);
    }
  },
  getById: async (req: any, res: Response) => {
    try {
      const result = await BankingTransaction.findById(req.params.id).populate(
        'bank',
        'bankName bankBranch accountHolderName accountNumber'
      );
      if (!result)
        return formatResponse(res, 404, false, 'Banking Transaction not found');
      return formatResponse(
        res,
        200,
        true,
        'Banking Transaction fetched',
        result
      );
    } catch (error) {
      Logger.error('Banking Transaction fetch error:', error);
      return formatResponse(
        res,
        500,
        false,
        'Failed to fetch Banking Transaction',
        error
      );
    }
  },
  update: async (req: any, res: Response) => {
    try {
      const { ...updateData } = req.body;

      const oldData = await BankingTransaction.findById(req.params.id);
      if (!oldData) {
        formatResponse(res, 404, false, 'Income not found');
        return;
      }

      const result = await BankingTransaction.findByIdAndUpdate(
        req.params.id,
        updateData,
        {
          new: true,
        }
      );

      if (!result)
        return formatResponse(res, 404, false, 'Banking Transaction not found');

      return formatResponse(
        res,
        200,
        true,
        'Banking Transaction updated',
        result
      );
    } catch (error) {
      Logger.error('Banking Transaction update error:', error);
      return formatResponse(
        res,
        500,
        false,
        'Failed to update Banking Transaction',
        error
      );
    }
  },
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || '[]');
      const submissionPromises = multiId.map(async (id) => {
        const res = await BankingTransaction.findById(id);
        if (!res) {
          console.warn(`ID ${id} not found.`);
          return null;
        }
        return res.deleteOne();
      });

      const results = await Promise.all(submissionPromises);
      return formatResponse(
        res,
        200,
        true,
        `You have Deleted ${results.filter(Boolean).length} data`
      );
    } catch (error) {
      Logger.error('Deletion error:', error);
      return formatResponse(res, 500, false, 'Failed to delete');
    }
  },
};

const createBalanceSheet = async (data: IFinancialTransaction) => {
  const { txdAmount, txdCategory, balanceAgainst, ...otherFields } = data;
  const previousEntry = await BalanceSheetModel.findOne({balanceAgainst:balanceAgainst}).sort({ createdAt: -1 });
  let finalBalance = txdAmount;
  if (previousEntry) {
    finalBalance = txdCategory === "CREDIT"
      ? previousEntry.totalBalance + txdAmount
      : previousEntry.totalBalance - txdAmount;
  }
  return BalanceSheetModel.create({
    ...otherFields,
    balanceAgainst,
    txdAmount,
    txdCategory,
    totalBalance: finalBalance,
  });
};
const createIncomeStatement = async (data: IIncomeStatement) => {
  const { ...otherFields } = data;
  return IncomeStatementModel.create({
    ...otherFields
  });
};
const createFinancialTransaction = async (data: IFinancialTransaction) => {
  const {date, balanceAgainst,  txdAmount, txdCategory, accCode, remark, accDescription, bank, ...otherFields } = data;
  const previousEntry = await TransactionModel.findOne().sort({ _id: -1 });
  let finalBalance = txdAmount;
  if (previousEntry) {
    finalBalance = txdCategory === "CREDIT"
      ? previousEntry.totalBalance + txdAmount
      : previousEntry.totalBalance - txdAmount;
  }
    const financialData:IFinancialTransaction  = {
      ...otherFields,
        bank,
        date,
        balanceAgainst,
        accCode,
        accDescription,
        txdAmount,
        txdCategory,
        remark,
        totalBalance: finalBalance,
    }
   await createBalanceSheet(financialData)

    const incomeStatementData: any = {
        date,
        accCode,
        accDescription,
        ...(balanceAgainst ? { balanceAgainst } : {}),
        txdAmount,
        remark,
        category: txdCategory === "CREDIT" ? "PROFIT" : "LOSS",
        createdBy: otherFields.createdBy,
        updatedBy: otherFields.updatedBy,
    }
   await createIncomeStatement(incomeStatementData)

  if (otherFields.paymentMethod === "BANK") {
    const data: IBankingTransaction = {
      ...otherFields,
      bank,
      date,
      accCode,
      accDescription,
      transactionNo: otherFields?.transactionNo,
      transactionType: txdCategory,
      transactionAmount: txdAmount,
      openingBalance: 0, 
      closingBalance: 0, 
      remark
    };
    await createBankingTransaction(data);
  }

  return TransactionModel.create({
    ...otherFields,
    date,
    accCode,
    balanceAgainst,
    accDescription,
    txdAmount,
    txdCategory,
    totalBalance: finalBalance,
  });
};

const financialTransactionController = {
  create: async (req: any, res: Response) => {
    try {
      const { ...financialData} = req.body as IFinancialTransaction;
      const userId = req.user?.id; 
      const data = {  ...financialData } 
      if (!userId) {
        return formatResponse(res, 401, false, "Unauthorized");
      }
      const result = await createFinancialTransaction(data);
      return formatResponse(res, 201, true, "Transaction created", result);
    } catch (error) {
      Logger.error("Transaction creation error:", {
        error,
        body: req.body,
        user: req.user?.id,
      });

      return formatResponse(res, 500, false, "Failed to create Transaction", error);
    }
  },
  getAll: async (req: any, res: Response) => {
    try {
      const { limit = "20", page = "1", search, startDate, endDate, targetMonth, targetYear, role,    ...rest } = req.query;
      const limittt = Math.max(parseInt(limit, 10), 1); 
      const currentPage = Math.max(parseInt(page, 10), 1); 
      const skip = (currentPage - 1) * limittt;       
      const query: any = {};
        Object.keys(rest).forEach((key) => {
            query[key] = rest[key];
        });

      if (startDate && endDate) {
        query.date = {
          $gte: startDate,
          $lte: endDate,
        };
      }

      if (search) {
        query.$or = [
          { paymentMethod: { $regex: search, $options: "i" } },
          { txdCategory: { $regex: search, $options: "i" } },
          { txdAmount: { $regex: search, $options: "i" } },
          { txdId: { $regex: search, $options: "i" } },
        ];
      }

      const totalData = await TransactionModel.countDocuments(query);
      const result = await TransactionModel.find(query)
        .sort("-createdAt")
        .populate("linkedUser", "email role commonInfo")
        .populate("balanceAgainst", "email role commonInfo")
        .populate("bank", "bankName bankBranch accountHolderName accountNumber")
        .skip(skip)
        .limit(limittt);

      const filteredData = role
        ? result.filter((record) => (record?.linkedUser as any)?.role === role)
        : result;

      const structuredData = filteredData.filter(item => {
              try {
                  const startDate = new Date(item.date);
                  const attYear = startDate.getFullYear().toString();
                  const attMonth = (startDate.getMonth() + 1).toString().padStart(2, '0'); 
                  return attYear === targetYear && attMonth === targetMonth;
              } catch (error) {
                Logger.warn(`Invalid date format for attendance record: ${item.date}`);
                 return false; 
              }
            });
       const finalData= targetMonth? structuredData:filteredData
       const totalTransaction = finalData?.reduce((sum, trans) => sum + (trans.txdAmount || 0), 0);

       const { totalCredit, totalDebit } = finalData?.reduce(
        (totals, trans) => {
          const amount = trans.txdAmount || 0;
          if (trans.txdCategory === "CREDIT") {
            totals.totalCredit += amount;
          } else if (trans.txdCategory === "DEBIT") {
            totals.totalDebit += amount;
          }
          return totals;
        },
        { totalCredit: 0, totalDebit: 0 }
      ) || { totalCredit: 0, totalDebit: 0 };
      
        const response = {
          totalTransaction,
          totalCredit,
          totalDebit,
          transactions: finalData,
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
        "Transaction fetched",
        response
      );
    } catch (error) {
      Logger.error("Transaction fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Transaction",
        error
      );
    }
  },
  getById: async (req: any, res: Response) => {
    try {
      const transaction = await TransactionModel.findById(
        req.params.id
      )
      .populate("linkedUser", "email role commonInfo")
      .populate("balanceAgainst", "email role commonInfo")
      .populate("bank", "bankName bankBranch accountHolderName accountNumber")

      if (!transaction)
        return formatResponse(res, 404, false, "Transaction not found");

      return formatResponse(
        res,
        200,
        true,
        "Transaction fetched",
        transaction
      );
    } catch (error) {
      Logger.error("Transaction fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Transaction",
        error
      );
    }
  },
  update: async (req: any, res: Response) => {
    try {
      const {  ...updateData } = req.body;
        const oldData = await TransactionModel.findById(req.params.id);
        if (!oldData) {
          formatResponse(res, 404, false, "Transaction not found");
          return;
        }
   
      const result = await TransactionModel.findByIdAndUpdate(
        req.params.id,
        updateData,
        {
          new: true,
        }
      );

      if (!result)
        return formatResponse(res, 404, false, "Transaction not found");

      return formatResponse(
        res,
        200,
        true,
        "Transaction updated",
        result
      );
    } catch (error) {
      Logger.error("Transaction update error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to update Transaction",
        error
      );
    }
  },
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || "[]");
      const submissionPromises = multiId.map(async (id) => {
        const res = await TransactionModel.findById(id);
        if (!res) {
          console.warn(`ID ${id} not found.`);
          return null; 
        }
        return res.deleteOne();
      });
  
      const results = await Promise.all(submissionPromises);
      return formatResponse(res, 200, true, `You have Deleted ${results.filter(Boolean).length} data`);
  
    } catch (error) {
      Logger.error("Deletion error:", error);
      return formatResponse(res, 500, false, "Failed to delete");
    }
  }, 
};

const balanceSheetController = {
  create: async (req: any, res: Response) => {
    try {
      const data = req.body as IFinancialTransaction;
      const userId = req.user?.id;
      if (!userId) {
        return formatResponse(res, 401, false, "Unauthorized");
      }
      const result = await createBalanceSheet(data);
      return formatResponse(res, 201, true, "Balance-sheet created", result);
    } catch (error) {
      Logger.error("Balance-sheet creation error:", {
        error,
        body: req.body,
        user: req.user?.id,
      });

      return formatResponse(res, 500, false, "Failed to create Balance-sheet", error);
    }
  },
  getAll: async (req: any, res: Response) => {
    try {
      const { limit = "20", page = "1", search, startDate, endDate, targetMonth, targetYear, role,    ...rest } = req.query;
      const limittt = Math.max(parseInt(limit, 10), 1); 
      const currentPage = Math.max(parseInt(page, 10), 1); 
      const skip = (currentPage - 1) * limittt;        
      const query: any = {};
        Object.keys(rest).forEach((key) => {
            query[key] = rest[key];
        });


      if (startDate && endDate) {
        query.date = {
          $gte: startDate,
          $lte: endDate,
        };
      }

      if (search) {
        query.$or = [
          { paymentMethod: { $regex: search, $options: "i" } },
          { txdCategory: { $regex: search, $options: "i" } },
          { txdAmount: { $regex: search, $options: "i" } },
          { txdId: { $regex: search, $options: "i" } },
        ];
      }

      const totalData = await BalanceSheetModel.countDocuments(query);
      const result = await BalanceSheetModel.find(query)
        .sort("-createdAt")
        .populate("linkedUser", "email role commonInfo")
        .populate("balanceAgainst", "email role commonInfo")
        .populate("createdBy", "email role commonInfo")
        .populate("bank", "bankName bankBranch accountHolderName accountNumber")
        .skip(skip)
        .limit(limittt);

      const structuredData = result.filter(item => {
              try {
                  const startDate = new Date(item.date);
                  const attYear = startDate.getFullYear().toString();
                  const attMonth = (startDate.getMonth() + 1).toString().padStart(2, '0'); 
                  return attYear === targetYear && attMonth === targetMonth;
              } catch (error) {
                Logger.warn(`Invalid date format for attendance record: ${item.date}`);
                 return false; 
              }
            });
       const finalData= targetMonth? structuredData:result
       const totalTransaction = finalData?.reduce((sum, trans) => sum + (trans.txdAmount || 0), 0);

       const { totalCredit, totalDebit } = finalData?.reduce(
        (totals, trans) => {
          const amount = trans.txdAmount || 0;
          if (trans.txdCategory === "CREDIT") {
            totals.totalCredit += amount;
          } else if (trans.txdCategory === "DEBIT") {
            totals.totalDebit += amount;
          }
          return totals;
        },
        { totalCredit: 0, totalDebit: 0 }
      ) || { totalCredit: 0, totalDebit: 0 };
      
        const response = {
          totalTransaction,
          totalCredit,
          totalDebit,
          balanceSheet: finalData,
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
        "Balance-sheet fetched",
        response
      );
    } catch (error) {
      Logger.error("Balance-sheet fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Balance-sheet",
        error
      );
    }
  },
  getById: async (req: any, res: Response) => {
    try {
      const transaction = await BalanceSheetModel.findById(
        req.params.id
      )
      .populate("user", "email role commonInfo")
      .populate("bank", "bankName bankBranch accountHolderName accountNumber")

      if (!transaction)
        return formatResponse(res, 404, false, "Balance-sheet not found");

      return formatResponse(
        res,
        200,
        true,
        "Balance-sheet fetched",
        transaction
      );
    } catch (error) {
      Logger.error("Balance-sheet fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Balance-sheet",
        error
      );
    }
  },
};

const incomeStatementController = {
  create: async (req: any, res: Response) => {
    try {
      const data = req.body as IIncomeStatement;
      const userId = req.user?.id;
      if (!userId) {
        return formatResponse(res, 401, false, "Unauthorized");
      }
      const result = await createIncomeStatement(data);
      return formatResponse(res, 201, true, "Income Statement created", result);
    } catch (error) {
      return formatResponse(res, 500, false, "Failed to create Income Statement", error);
    }
  },
  getAll: async (req: any, res: Response) => {
    try {
      const { limit = "20", page = "1", startDate, endDate, targetMonth, targetYear,    ...rest } = req.query;
      const limittt = Math.max(parseInt(limit, 10), 1); 
      const currentPage = Math.max(parseInt(page, 10), 1); 
      const skip = (currentPage - 1) * limittt;       
      const query: any = {};
        Object.keys(rest).forEach((key) => {
            query[key] = rest[key];
        });

      if (startDate && endDate) {
        query.date = {
          $gte: startDate,
          $lte: endDate,
        };
      }

      const totalData = await IncomeStatementModel.countDocuments(query);
      const result = await IncomeStatementModel.find(query)
        .sort("-createdAt")
        .populate("linkedUser", "email role commonInfo")
        .populate("balanceAgainst", "email role balanceAgainst")
        .populate("createdBy", "email role commonInfo")
        .skip(skip)
        .limit(limittt);

      const structuredData = result.filter(item => {
              try {
                  const startDate = new Date(item.date);
                  const attYear = startDate.getFullYear().toString();
                  const attMonth = (startDate.getMonth() + 1).toString().padStart(2, '0'); 
                  return attYear === targetYear && attMonth === targetMonth;
              } catch (error) {
                Logger.warn(`Invalid date format for attendance record: ${item.date}`);
                 return false; 
              }
            });

       const finalData= targetMonth? structuredData:result

       const { totalProfit, totalLoss } = finalData?.reduce(
        (totals, trans) => {
          const amount = trans.txdAmount || 0;
          if (trans.category === "PROFIT") {
            totals.totalProfit += amount;
          } else if (trans.category === "LOSS") {
            totals.totalLoss += amount;
          }
          return totals;
        },
        { totalProfit: 0, totalLoss: 0 }
          ) || { totalProfit: 0, totalLoss: 0 };
      
        const response = {
          totalProfit,
          totalLoss,
          incomeStatements: finalData,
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
        "Income Statement fetched",
        response
      );
    } catch (error) {
      Logger.error("Income Statement fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Income Statement",
        error
      );
    }
  },
};

export {
  bankController,
  bankTransactionController, 
  financialTransactionController,
  createFinancialTransaction,
  balanceSheetController,
  createIncomeStatement,
  incomeStatementController,

 };
