import { Router } from "express";

import {geminiController} from "../controller/gemini.controller";
import {
    authenticate, 
    authorize, 
    isAdmin,
    isRetailer, 
    isSuperAdmin, 
    isVendor 
} from "../middleware/auth.middleware";
import createControllerRoutes from "../utilities/createControllerRoute";
import constants from "../constants";
import { checkPermission } from "../middleware/permission.middleware";
const { PERMISSIONMODULES, PERMISSIONSUBMODULES } = constants;

const router = Router();

const combinedRoute = createControllerRoutes("/openAi", geminiController, {
  create: [authenticate],
});

router.use(combinedRoute);

export default router;