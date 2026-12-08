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
import {  systemSettingController } from "../controller/settings.controller";
import { organizationController } from "../controller/common.controller";
import { dashboardController } from "../controller/dashboard.controller";
import constants from "../constants";
import { checkPermission } from "../middleware/permission.middleware";

const { PERMISSIONMODULES, PERMISSIONSUBMODULES } = constants;
const router = Router();

 const organizationRoute = createControllerRoute("/organization", organizationController,{
     create:[],
     getAll: [authenticate],
     update:[authenticate],
     getById:[authenticate],
     delete: [authenticate],
 })

 const dashboardRoute = createControllerRoute("/dashboard", dashboardController,{
     getAll: [authenticate],
 })

 const systemRoute = createControllerRoute("/system", systemSettingController,{
      /**
     * @swagger
     * /system:
     *   post:
     *     summary: Create a new system setting
     *     tags: [SystemSetting]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/CreateSystemSetting'
     *           encoding:
     *             image:
     *               contentType: image/*
     *     responses:
     *       201:
     *         description: SystemSetting created successfully
     *         content:
     *           application/json:
     *             schema:
     *               allOf:
     *                 - $ref: '#/components/schemas/Success'
     *                 - type: object
     *                   properties:
     *                     data:
     *                       $ref: '#/components/schemas/SystemSetting'
     *       400:
     *         $ref: '#/components/responses/BadRequest'
     *       401:
     *         $ref: '#/components/responses/Unauthorized'
     *       403:
     *         $ref: '#/components/responses/Forbidden'
     *       500:
     *         $ref: '#/components/responses/InternalServerError'
     */
     create:[authenticate],
          /**
     * @swagger
     * /system:
     *   get:
     *     summary: Get all system with filtering and pagination
     *     tags: [SystemSetting]
     *     parameters:
     *       - $ref: '#/components/parameters/PageParam'
     *       - $ref: '#/components/parameters/LimitParam'
     *       - $ref: '#/components/parameters/IncludeInactiveParam'
     *       - $ref: '#/components/parameters/CategoryParam'
     *       - $ref: '#/components/parameters/SearchParam'
     *     responses:
     *       200:
     *         description: SystemSetting retrieved successfully
     *         content:
     *           application/json:
     *             schema:
     *               allOf:
     *                 - $ref: '#/components/schemas/Success'
     *                 - type: object
     *                   properties:
     *                     data:
     *                       type: object
     *                       properties:
     *                         systemSettings:
     *                           type: array
     *                           items:
     *                             $ref: '#/components/schemas/SystemSetting'
     *                         pagination:
     *                           $ref: '#/components/schemas/Pagination'
     *       400:
     *         $ref: '#/components/responses/BadRequest'
     *       500:
     *         $ref: '#/components/responses/InternalServerError'
     */
     getAll: [authenticate],
          
    /**
     * @swagger
     * /system/{id}:
     *   patch:
     *     summary: Update an SystemSetting item
     *     tags: [SystemSetting]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *           format: objectId
     *         description: SystemSetting ID
     *         example: 507f1f77bcf86cd799439011
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/UpdateSystemSetting'
     *           encoding:
     *             image:
     *               contentType: image/*
     *     responses:
     *       200:
     *         description: SystemSetting updated successfully
     *         content:
     *           application/json:
     *             schema:
     *               allOf:
     *                 - $ref: '#/components/schemas/Success'
     *                 - type: object
     *                   properties:
     *                     data:
     *                       $ref: '#/components/schemas/SystemSetting'
     *       400:
     *         $ref: '#/components/responses/BadRequest'
     *       401:
     *         $ref: '#/components/responses/Unauthorized'
     *       403:
     *         $ref: '#/components/responses/Forbidden'
     *       404:
     *         $ref: '#/components/responses/NotFound'
     *       500:
     *         $ref: '#/components/responses/InternalServerError'
     */
     update:[authenticate],
       /**
     * @swagger
     * /system/{id}:
     *   get:
     *     summary: Get SystemSetting by ID
     *     tags: [SystemSetting]
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *           format: objectId
     *         description: SystemSetting ID
     *         example: 507f1f77bcf86cd799439011
     *     responses:
     *       200:
     *         description: SystemSetting retrieved successfully
     *         content:
     *           application/json:
     *             schema:
     *               allOf:
     *                 - $ref: '#/components/schemas/Success'
     *                 - type: object
     *                   properties:
     *                     data:
     *                       $ref: '#/components/schemas/SystemSetting'
     *       400:
     *         $ref: '#/components/responses/BadRequest'
     *       404:
     *         $ref: '#/components/responses/NotFound'
     *       500:
     *         $ref: '#/components/responses/InternalServerError'
     */
     getById:[authenticate],

             /**
     * @swagger
     * /system:
     *   delete:
     *     summary: Delete one or multiple system (soft delete)
     *     description: |
     *       Delete SystemSetting by providing a single ID or an array of IDs.
     *       Requires admin privileges.
     *     tags: [SystemSetting]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: query
     *         name: id
     *         required: true
     *         description: |
     *           Single SystemSetting ID as a string or multiple SystemSetting IDs as a JSON array string.
     *           Example single ID - "507f1f77bcf86cd799439011"
     *           Example multiple IDs - "[\"507f1f77bcf86cd799439011\", \"614a92c8b3d5f82aec4d7a12\"]"
     *         schema:
     *           oneOf:
     *             - type: string
     *               example: "507f1f77bcf86cd799439011"
     *             - type: array
     *               items:
     *                 type: string
     *               example: ["507f1f77bcf86cd799439011", "614a92c8b3d5f82aec4d7a12"]
     *     responses:
     *       200:
     *         description: SystemSetting deleted successfully
     *         content:
     *           application/json:
     *             schema:
     *               allOf:
     *                 - $ref: '#/components/schemas/Success'
     *                 - type: object
     *                   properties:
     *                     data:
     *                       type: object
     *                       properties:
     *                         message:
     *                           type: string
     *                           example: "Deleted 2 of 3 SystemSetting"
     *                         results:
     *                           type: array
     *                           items:
     *                             type: object
     *                             properties:
     *                               status:
     *                                 type: string
     *                                 enum: [deleted, not_found, error]
     *                                 example: "deleted"
     *                               productId:
     *                                 type: string
     *                                 example: "507f1f77bcf86cd799439011"
     *                               error:
     *                                 type: string
     *                                 example: "Error message if status is error"
     *       400:
     *         description: |
     *           Bad Request - Possible reasons:
     *           - No SystemSetting IDs provided
     *           - Empty product ID list
     *           - Invalid SystemSetting ID format
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/Error'
     *             examples:
     *               noIds:
     *                 value:
     *                   success: false
     *                   message: "No Transactions IDs provided"
     *                   data: null
     *               emptyList:
     *                 value:
     *                   success: false
     *                   message: "Empty Transaction ID list"
     *                   data: null
     *               invalidFormat:
     *                 value:
     *                   success: false
     *                   message: "Invalid product ID format"
     *                   data:
     *                     invalidIds: ["invalid-id-1", "invalid-id-2"]
     *       401:
     *         $ref: '#/components/responses/Unauthorized'
     *       403:
     *         $ref: '#/components/responses/Forbidden'
     *       500:
     *         $ref: '#/components/responses/InternalServerError'
     */
     delete: [authenticate],
 })

router.use(dashboardRoute);
router.use(organizationRoute);
router.use(systemRoute);
export default router;
