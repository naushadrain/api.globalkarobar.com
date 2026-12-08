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
import { vehicleAssignmentController, vehicleProfileController } from "../controller/cargo.controller";
import constants from "../constants";
import { checkPermission } from "../middleware/permission.middleware";

const { PERMISSIONMODULES, PERMISSIONSUBMODULES } = constants;
const router = Router();

 const vehicleProfileRoute = createControllerRoute("/vehicle-profile", vehicleProfileController,{
     create:[authenticate],
     getAll: [authenticate],
     update:[authenticate],
     getById:[authenticate],
     delete: [authenticate],
 })

 const cargoAssignementRoute = createControllerRoute("/cargo-assignment", vehicleAssignmentController,{
     create:[authenticate],
     getAll: [authenticate],
     update:[authenticate],
     getById:[authenticate],
     delete: [authenticate],
 })

router.use(vehicleProfileRoute);
router.use(cargoAssignementRoute);
export default router;
