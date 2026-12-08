import { Router } from "express";
import { messageController } from "../controller/message.controller";
import {
    authenticate, 
    authorize, 
    isAdmin,
    isRetailer, 
    isSuperAdmin, 
    isVendor 
} from "../middleware/auth.middleware";
import createControllerRoutes from "../utilities/createControllerRoute";
import {processNestedFiles} from "../utilities/fileHandler1";
import {upload} from "../utilities/multer";

const router = Router();

const commonRoutes = createControllerRoutes("/message", messageController, {
  getAll: [authenticate],
});

router.use(commonRoutes);

router.delete("/message", authenticate, messageController.delete);
router.post("/message/:receiverId", authenticate,upload.any(),processNestedFiles, messageController.create);
router.patch("/message/call-status", authenticate, messageController.updateCallStatus);
router.get('/conversation',authenticate,messageController.getConversation)


export default router;
