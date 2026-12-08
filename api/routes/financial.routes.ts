import { Router } from "express";
import {
    authenticate, 
    authorize, 
    isAdmin,
    isRetailer, 
    isSuperAdmin, 
    isVendor 
} from "../middleware/auth.middleware";
import createControllerRoute from "../utilities/createControllerRoute";
import {
    bankController,
    bankTransactionController,
    balanceSheetController,
    incomeStatementController,
    financialTransactionController 
} from "../controller/financial.controller";
import {
  expensesCategoryController,
  expensesController
} from "../controller/expensesManagement.controller";

import constants from "../constants";
import { checkPermission } from "../middleware/permission.middleware";
const { PERMISSIONMODULES, PERMISSIONSUBMODULES } = constants;

const router = Router();

 const bankRoute = createControllerRoute("/bank", bankController,{
     create:[authenticate],
     getAll: [authenticate],
     update:[authenticate],
     getById:[authenticate],
     delete: [authenticate],
 })

 const bankingTransactionRoute = createControllerRoute("/bank-transaction", bankTransactionController,{
     create:[authenticate],
     getAll: [authenticate],
     update:[authenticate],
     getById:[authenticate],
     delete: [authenticate],
 })

 const financialTransactionRoute = createControllerRoute("/financial-transaction", financialTransactionController,{
     create:[authenticate],
     getAll: [authenticate],
     update:[authenticate],
     getById:[authenticate],
     delete: [authenticate],
 })

 const balanceSheetRoute = createControllerRoute("/balancesheet", balanceSheetController,{
     create:[authenticate],
     getAll: [authenticate],
     getById:[authenticate],
 })

 const incomeStatementRoute = createControllerRoute("/income-statement", incomeStatementController,{
     create:[authenticate],
     getAll: [authenticate],
     getById:[authenticate],
 })

  const expensesCategoryRoute = createControllerRoute("/expenses-category", expensesCategoryController,{
     create:[authenticate],
     getAll: [authenticate],
     update:[authenticate],
     getById:[authenticate],
     delete: [authenticate],
 })

  const expensesRoute = createControllerRoute("/expenses", expensesController,{
     create:[authenticate],
     getAll: [authenticate],
     update:[authenticate],
     getById:[authenticate],
     delete: [authenticate],
 })

router.use(bankRoute);
router.use(bankingTransactionRoute);
router.use(financialTransactionRoute);
router.use(balanceSheetRoute);
router.use(incomeStatementRoute);
router.use(expensesCategoryRoute);
router.use(expensesRoute);

export default router;
