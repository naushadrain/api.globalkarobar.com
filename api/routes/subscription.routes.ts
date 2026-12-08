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
import { subscriptionController, planController,serviceController } from "../controller/subscription.controller";
import constants from "../constants";
import { checkPermission } from "../middleware/permission.middleware";

const { PERMISSIONMODULES, PERMISSIONSUBMODULES } = constants;
const router = Router();

 const serviceRoute = createControllerRoute("/service", serviceController,{
     create:[authenticate],
     getAll: [authenticate],
     update:[authenticate],
     getById:[authenticate],
     delete: [authenticate],
 })

 const planRoute = createControllerRoute("/plan", planController,{
     create:[authenticate],
     getAll: [authenticate],
     update:[authenticate],
     getById:[authenticate],
     delete: [authenticate],
 })

 const subscriptionRoute = createControllerRoute("/subscription", subscriptionController,{
     create:[authenticate],
     getAll: [authenticate],
     update:[authenticate],
     getById:[authenticate],
     delete: [authenticate],
 })

router.use(serviceRoute);
router.use(planRoute);
router.use(subscriptionRoute);

export default router;
