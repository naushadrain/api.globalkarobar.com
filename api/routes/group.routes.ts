import express from "express";
import createControllerRoutes from "../utilities/createControllerRoute";
import {groupChatController} from "../controller/group.controller";
import {
    authenticate, 
    authorize, 
    isAdmin,
    isRetailer, 
    isSuperAdmin, 
    isVendor 
} from "../middleware/auth.middleware";
import {upload} from "../utilities/multer";
import {processFilesMiddleware} from "../utilities/fileHandler1";

const router = express.Router();
const GroupRouter = createControllerRoutes('/group',groupChatController,{
    create:[authenticate,upload.any(),processFilesMiddleware],
    getAll:[authenticate],
    update:[authenticate,upload.any(),processFilesMiddleware],
    delete:[authenticate],
})
router.use(GroupRouter);
router.post('/participants',authenticate,upload.any(),processFilesMiddleware,groupChatController.addParticipants)
router.delete('/participants',authenticate,groupChatController.removeParticipant)

export default router;
