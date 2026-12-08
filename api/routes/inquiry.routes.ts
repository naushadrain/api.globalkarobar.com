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
import { inquiryController } from "../controller/inquiry.controller";
import constants from "../constants";
import { checkPermission } from "../middleware/permission.middleware";

const { PERMISSIONMODULES, PERMISSIONSUBMODULES } = constants;
const router = Router();

 const inquiryRoute = createControllerRoute("/inquiry", inquiryController,{
        /**
     * @swagger
     * /inquiry:
     *   post:
     *     summary: Create a new Inquiry
     *     tags: [Inquiry]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/CreateInquiry'
     *           encoding:
     *             image:
     *               contentType: image/*
     *     responses:
     *       201:
     *         description: Inquiry created successfully
     *         content:
     *           application/json:
     *             schema:
     *               allOf:
     *                 - $ref: '#/components/schemas/Success'
     *                 - type: object
     *                   properties:
     *                     data:
     *                       $ref: '#/components/schemas/Inquiry'
     *       400:
     *         $ref: '#/components/responses/BadRequest'
     *       401:
     *         $ref: '#/components/responses/Unauthorized'
     *       403:
     *         $ref: '#/components/responses/Forbidden'
     *       500:
     *         $ref: '#/components/responses/InternalServerError'
     */
     create:[],

     /**
     * @swagger
     * /inquiry:
     *   get:
     *     summary: Get all Inquiry
     *     tags: [Inquiry]
     *     parameters:
     *       - $ref: '#/components/parameters/PageParam'
     *       - $ref: '#/components/parameters/LimitParam'
     *       - $ref: '#/components/parameters/IncludeInactiveParam'
     *     responses:
     *       200:
     *         description: Inquiries retrieved successfully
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
     *                         categories:
     *                           type: array
     *                           items:
     *                             $ref: '#/components/schemas/Inquiry'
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
     * /inquiry/{id}:
     *   patch:
     *     summary: Update a Inquiry
     *     tags: [Inquiry]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *           format: objectId
     *         description: Category ID
     *         example: 507f1f77bcf86cd799439011
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/UpdateInquiry'
     *           encoding:
     *             image:
     *               contentType: image/*
     *     responses:
     *       200:
     *         description: Inquiry updated successfully
     *         content:
     *           application/json:
     *             schema:
     *               allOf:
     *                 - $ref: '#/components/schemas/Success'
     *                 - type: object
     *                   properties:
     *                     data:
     *                       $ref: '#/components/schemas/Inquiry'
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
* /inquiry/{id}:
*   get:
*     summary: Get Inquiry by ID
*     tags: [Inquiry]
*     parameters:
*       - in: path
*         name: id
*         required: true
*         schema:
*           type: string
*           format: objectId
*         description: Inquiry ID
*         example: 507f1f77bcf86cd799439011
*     responses:
*       200:
*         description: Inquiry retrieved successfully
*         content:
*           application/json:
*             schema:
*               allOf:
*                 - $ref: '#/components/schemas/Success'
*                 - type: object
*                   properties:
*                     data:
*                       $ref: '#/components/schemas/Inquiry'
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
     * /inquiry:
     *   delete:
     *     summary: Delete one or multiple inquiry (soft delete)
     *     description: |
     *       Delete categories by providing a single ID or an array of IDs.
     *       Requires admin privileges.
     *     tags: [Inquiry]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: query
     *         name: id
     *         required: true
     *         description: |
     *           Single inquiry ID as a string or multiple inquiries IDs as a JSON array string.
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
     *         description: Inquiries deleted successfully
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
     *                           example: "Deleted 2 of 3 inquiries"
     *                         results:
     *                           type: array
     *                           items:
     *                             type: object
     *                             properties:
     *                               status:
     *                                 type: string
     *                                 enum: [deleted, not_found, error]
     *                                 example: "deleted"
     *                               categoryId:
     *                                 type: string
     *                                 example: "507f1f77bcf86cd799439011"
     *                               error:
     *                                 type: string
     *                                 example: "Error message if status is error"
     *       400:
     *         description: |
     *           Bad Request - Possible reasons:
     *           - No inquiry IDs provided
     *           - Empty inquiry ID list
     *           - Invalid inquiry ID format
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/Error'
     *             examples:
     *               noIds:
     *                 value:
     *                   success: false
     *                   message: "No category IDs provided"
     *                   data: null
     *               emptyList:
     *                 value:
     *                   success: false
     *                   message: "Empty category ID list"
     *                   data: null
     *               invalidFormat:
     *                 value:
     *                   success: false
     *                   message: "Invalid category ID format"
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

router.use(inquiryRoute);
export default router;
