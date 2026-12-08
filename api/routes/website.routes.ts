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
import { aboutUsController, newsLetterController, returnPolicyController, contactusController, bannerController, footerLinkController } from "../controller/settings.controller";
import constants from "../constants";
import { checkPermission } from "../middleware/permission.middleware";

const { PERMISSIONMODULES, PERMISSIONSUBMODULES } = constants;
const router = Router();

 const aboutusRoute = createControllerRoute("/aboutus", aboutUsController,{
     create:[authenticate],
     getAll: [],
     update:[authenticate],
     getById:[authenticate],
     delete: [authenticate],
 })
 const footerLinkRoute = createControllerRoute("/footerlinks", footerLinkController,{
     create:[authenticate],
     getAll: [],
     update:[authenticate],
     getById:[authenticate],
     delete: [authenticate],
 })

 const newsletterRoute = createControllerRoute("/newsletter", newsLetterController,{
     create:[],
     getAll: [authenticate],
     update:[authenticate],
     getById:[authenticate],
     delete: [authenticate],
 })

 const returnpolicyRoute = createControllerRoute("/returnpolicy", returnPolicyController,{
     create:[authenticate],
     getAll: [],
     update:[authenticate],
     getById:[authenticate],
     delete: [authenticate],
 })

 const contactusRoute = createControllerRoute("/contactus", contactusController,{
     create:[],
     getAll: [authenticate],
     update:[authenticate],
     getById:[authenticate],
     delete: [authenticate],
 })

 const bannerRoute = createControllerRoute("/banner", bannerController,{
     create:[authenticate],
     getAll: [],
     update:[authenticate],
     getById:[authenticate],
     delete: [authenticate],
 })

router.use(aboutusRoute);
router.use(newsletterRoute);
router.use(returnpolicyRoute);
router.use(contactusRoute);
router.use(bannerRoute);
router.use(footerLinkRoute);
export default router;
