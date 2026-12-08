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
    product,
    productBrand,
    productCategory,
    inventoryController,
    warehouse,
    reviewController
} from "../controller/inventory.controller";
import {
    masterInvoiceController,
    cartController,
    orderController,
} from "../controller/productTransaction"
import constants from "../constants";
import { checkPermission } from "../middleware/permission.middleware";
import { couponController, couponListController } from "../controller/coupon.controller";
const { PERMISSIONMODULES, PERMISSIONSUBMODULES } = constants;

const router = Router();

const categoryRoute = createControllerRoute("/category", productCategory, {

    /**
     * @swagger
     * /category:
     *   post:
     *     summary: Create a new category
     *     tags: [Categories]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/CreateCategory'
     *           encoding:
     *             image:
     *               contentType: image/*
     *     responses:
     *       201:
     *         description: Category created successfully
     *         content:
     *           application/json:
     *             schema:
     *               allOf:
     *                 - $ref: '#/components/schemas/Success'
     *                 - type: object
     *                   properties:
     *                     data:
     *                       $ref: '#/components/schemas/Category'
     *       400:
     *         $ref: '#/components/responses/BadRequest'
     *       401:
     *         $ref: '#/components/responses/Unauthorized'
     *       403:
     *         $ref: '#/components/responses/Forbidden'
     *       500:
     *         $ref: '#/components/responses/InternalServerError'
     */
    create: [authenticate],

    /**
     * @swagger
     * /category:
     *   get:
     *     summary: Get all categories
     *     tags: [Categories]
     *     parameters:
     *       - $ref: '#/components/parameters/PageParam'
     *       - $ref: '#/components/parameters/LimitParam'
     *       - $ref: '#/components/parameters/IncludeInactiveParam'
     *     responses:
     *       200:
     *         description: Categories retrieved successfully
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
     *                             $ref: '#/components/schemas/Category'
     *                         pagination:
     *                           $ref: '#/components/schemas/Pagination'
     *       400:
     *         $ref: '#/components/responses/BadRequest'
     *       500:
     *         $ref: '#/components/responses/InternalServerError'
     */
    getAll: [],

    /**
     * @swagger
     * /category/{id}:
     *   patch:
     *     summary: Update a category
     *     tags: [Categories]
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
     *             $ref: '#/components/schemas/UpdateCategory'
     *           encoding:
     *             image:
     *               contentType: image/*
     *     responses:
     *       200:
     *         description: Category updated successfully
     *         content:
     *           application/json:
     *             schema:
     *               allOf:
     *                 - $ref: '#/components/schemas/Success'
     *                 - type: object
     *                   properties:
     *                     data:
     *                       $ref: '#/components/schemas/Category'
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
    update: [authenticate],
    /**
* @swagger
* /category/{id}:
*   get:
*     summary: Get category by ID
*     tags: [Categories]
*     parameters:
*       - in: path
*         name: id
*         required: true
*         schema:
*           type: string
*           format: objectId
*         description: Category ID
*         example: 507f1f77bcf86cd799439011
*     responses:
*       200:
*         description: Category retrieved successfully
*         content:
*           application/json:
*             schema:
*               allOf:
*                 - $ref: '#/components/schemas/Success'
*                 - type: object
*                   properties:
*                     data:
*                       $ref: '#/components/schemas/Category'
*       400:
*         $ref: '#/components/responses/BadRequest'
*       404:
*         $ref: '#/components/responses/NotFound'
*       500:
*         $ref: '#/components/responses/InternalServerError'
*/
    getById: [authenticate],

    /**
     * @swagger
     * /category:
     *   delete:
     *     summary: Delete one or multiple categories (soft delete)
     *     description: |
     *       Delete categories by providing a single ID or an array of IDs.
     *       Requires admin privileges.
     *     tags: [Categories]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: query
     *         name: id
     *         required: true
     *         description: |
     *           Single category ID as a string or multiple category IDs as a JSON array string.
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
     *         description: Categories deleted successfully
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
     *                           example: "Deleted 2 of 3 categories"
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
     *           - No category IDs provided
     *           - Empty category ID list
     *           - Invalid category ID format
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


const brandRoute = createControllerRoute("/brand", productBrand, {
        /**
     * @swagger
     * /brand:
     *   post:
     *     summary: Create a new brand
     *     tags: [ProductBrand]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/CreateProductBrand'
     *           encoding:
     *             image:
     *               contentType: image/*
     *     responses:
     *       201:
     *         description: Brand created successfully
     *         content:
     *           application/json:
     *             schema:
     *               allOf:
     *                 - $ref: '#/components/schemas/Success'
     *                 - type: object
     *                   properties:
     *                     data:
     *                       $ref: '#/components/schemas/ProductBrand'
     *       400:
     *         $ref: '#/components/responses/BadRequest'
     *       401:
     *         $ref: '#/components/responses/Unauthorized'
     *       403:
     *         $ref: '#/components/responses/Forbidden'
     *       500:
     *         $ref: '#/components/responses/InternalServerError'
     */

    create: [authenticate],

        /**
     * @swagger
     * /brand:
     *   get:
     *     summary: Get all ProductBrand
     *     tags: [ProductBrand]
     *     parameters:
     *       - $ref: '#/components/parameters/PageParam'
     *       - $ref: '#/components/parameters/LimitParam'
     *       - $ref: '#/components/parameters/IncludeInactiveParam'
     *     responses:
     *       200:
     *         description: ProductBrand retrieved successfully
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
     *                         ProductBrands:
     *                           type: array
     *                           items:
     *                             $ref: '#/components/schemas/ProductBrand'
     *                         pagination:
     *                           $ref: '#/components/schemas/Pagination'
     *       400:
     *         $ref: '#/components/responses/BadRequest'
     *       500:
     *         $ref: '#/components/responses/InternalServerError'
     */
    getAll: [],
        /**
     * @swagger
     * /brand/{id}:
     *   patch:
     *     summary: Update a ProductBrand
     *     tags: [ProductBrand]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *           format: objectId
     *         description: ProductBrand ID
     *         example: 507f1f77bcf86cd799439011
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/UpdateProductBrand'
     *           encoding:
     *             image:
     *               contentType: image/*
     *     responses:
     *       200:
     *         description: ProductBrand updated successfully
     *         content:
     *           application/json:
     *             schema:
     *               allOf:
     *                 - $ref: '#/components/schemas/Success'
     *                 - type: object
     *                   properties:
     *                     data:
     *                       $ref: '#/components/schemas/ProductBrand'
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
    update: [authenticate],
        /**
* @swagger
* /brand/{id}:
*   get:
*     summary: Get ProductBrand by ID
*     tags: [ProductBrand]
*     parameters:
*       - in: path
*         name: id
*         required: true
*         schema:
*           type: string
*           format: objectId
*         description: ProductBrand ID
*         example: 507f1f77bcf86cd799439011
*     responses:
*       200:
*         description: ProductBrand retrieved successfully
*         content:
*           application/json:
*             schema:
*               allOf:
*                 - $ref: '#/components/schemas/Success'
*                 - type: object
*                   properties:
*                     data:
*                       $ref: '#/components/schemas/ProductBrand'
*       400:
*         $ref: '#/components/responses/BadRequest'
*       404:
*         $ref: '#/components/responses/NotFound'
*       500:
*         $ref: '#/components/responses/InternalServerError'
*/
    getById: [authenticate],

        /**
     * @swagger
     * /brand:
     *   delete:
     *     summary: Delete one or multiple ProductBrand (soft delete)
     *     description: |
     *       Delete ProductBrand by providing a single ID or an array of IDs.
     *       Requires admin privileges.
     *     tags: [ProductBrand]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: query
     *         name: id
     *         required: true
     *         description: |
     *           Single ProductBrand ID as a string or multiple ProductBrand IDs as a JSON array string.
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
     *         description: ProductBrand deleted successfully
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
     *                           example: "Deleted 2 of 3 ProductBrand"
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
     *           - No category IDs provided
     *           - Empty category ID list
     *           - Invalid category ID format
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

const productRoute = createControllerRoute("/product", product, {

    /**
     * @swagger
     * /product:
     *   post:
     *     summary: Create a new product
     *     tags: [Products]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/CreateProduct'
     *           encoding:
     *             image:
     *               contentType: image/*
     *     responses:
     *       201:
     *         description: Product created successfully
     *         content:
     *           application/json:
     *             schema:
     *               allOf:
     *                 - $ref: '#/components/schemas/Success'
     *                 - type: object
     *                   properties:
     *                     data:
     *                       $ref: '#/components/schemas/Product'
     *       400:
     *         $ref: '#/components/responses/BadRequest'
     *       401:
     *         $ref: '#/components/responses/Unauthorized'
     *       403:
     *         $ref: '#/components/responses/Forbidden'
     *       500:
     *         $ref: '#/components/responses/InternalServerError'
     */
    create: [authenticate],

    /**
     * @swagger
     * /product:
     *   get:
     *     summary: Get all products with filtering and pagination
     *     tags: [Products]
     *     parameters:
     *       - $ref: '#/components/parameters/PageParam'
     *       - $ref: '#/components/parameters/LimitParam'
     *       - $ref: '#/components/parameters/IncludeInactiveParam'
     *       - $ref: '#/components/parameters/CategoryParam'
     *       - $ref: '#/components/parameters/SearchParam'
     *     responses:
     *       200:
     *         description: Products retrieved successfully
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
     *                         products:
     *                           type: array
     *                           items:
     *                             $ref: '#/components/schemas/Product'
     *                         pagination:
     *                           $ref: '#/components/schemas/Pagination'
     *       400:
     *         $ref: '#/components/responses/BadRequest'
     *       500:
     *         $ref: '#/components/responses/InternalServerError'
     */
    getAll: [],

    /**
     * @swagger
     * /product/{id}:
     *   patch:
     *     summary: Update a product
     *     tags: [Products]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *           format: objectId
     *         description: Product ID
     *         example: 507f1f77bcf86cd799439011
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/UpdateProduct'
     *           encoding:
     *             image:
     *               contentType: image/*
     *     responses:
     *       200:
     *         description: Product updated successfully
     *         content:
     *           application/json:
     *             schema:
     *               allOf:
     *                 - $ref: '#/components/schemas/Success'
     *                 - type: object
     *                   properties:
     *                     data:
     *                       $ref: '#/components/schemas/Product'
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
    update: [authenticate],

    /**
     * @swagger
     * /product/{id}:
     *   get:
     *     summary: Get product by ID
     *     tags: [Products]
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *           format: objectId
     *         description: Product ID
     *         example: 507f1f77bcf86cd799439011
     *     responses:
     *       200:
     *         description: Product retrieved successfully
     *         content:
     *           application/json:
     *             schema:
     *               allOf:
     *                 - $ref: '#/components/schemas/Success'
     *                 - type: object
     *                   properties:
     *                     data:
     *                       $ref: '#/components/schemas/Product'
     *       400:
     *         $ref: '#/components/responses/BadRequest'
     *       404:
     *         $ref: '#/components/responses/NotFound'
     *       500:
     *         $ref: '#/components/responses/InternalServerError'
     */
    getById: [],

    /**
     * @swagger
     * /product:
     *   delete:
     *     summary: Delete one or multiple products (soft delete)
     *     description: |
     *       Delete products by providing a single ID or an array of IDs.
     *       Requires admin privileges.
     *     tags: [Products]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: query
     *         name: id
     *         required: true
     *         description: |
     *           Single product ID as a string or multiple product IDs as a JSON array string.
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
     *         description: Products deleted successfully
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
     *                           example: "Deleted 2 of 3 products"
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
     *           - No product IDs provided
     *           - Empty product ID list
     *           - Invalid product ID format
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/Error'
     *             examples:
     *               noIds:
     *                 value:
     *                   success: false
     *                   message: "No product IDs provided"
     *                   data: null
     *               emptyList:
     *                 value:
     *                   success: false
     *                   message: "Empty product ID list"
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


// Inventory
const inventoryRoute = createControllerRoute("/inventory", inventoryController, {

     /**
     * @swagger
     * /inventory:
     *   post:
     *     summary: Create a new Inventory
     *     tags: [Inventory]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/CreateInventory'
     *           encoding:
     *             image:
     *               contentType: image/*
     *     responses:
     *       201:
     *         description: Inventory created successfully
     *         content:
     *           application/json:
     *             schema:
     *               allOf:
     *                 - $ref: '#/components/schemas/Success'
     *                 - type: object
     *                   properties:
     *                     data:
     *                       $ref: '#/components/schemas/Inventory'
     *       400:
     *         $ref: '#/components/responses/BadRequest'
     *       401:
     *         $ref: '#/components/responses/Unauthorized'
     *       403:
     *         $ref: '#/components/responses/Forbidden'
     *       500:
     *         $ref: '#/components/responses/InternalServerError'
     */
    create: [authenticate],
       /**
     * @swagger
     * /inventory:
     *   get:
     *     summary: Get all inventory with filtering and pagination
     *     tags: [Inventory]
     *     parameters:
     *       - $ref: '#/components/parameters/PageParam'
     *       - $ref: '#/components/parameters/LimitParam'
     *       - $ref: '#/components/parameters/IncludeInactiveParam'
     *       - $ref: '#/components/parameters/CategoryParam'
     *       - $ref: '#/components/parameters/SearchParam'
     *     responses:
     *       200:
     *         description: Inventory retrieved successfully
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
     *                         nventories:
     *                           type: array
     *                           items:
     *                             $ref: '#/components/schemas/Inventory'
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
     * /inventory/{id}:
     *   patch:
     *     summary: Update an inventory item
     *     tags: [Inventory]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *           format: objectId
     *         description: Inventory ID
     *         example: 507f1f77bcf86cd799439011
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/UpdateInventory'
     *           encoding:
     *             image:
     *               contentType: image/*
     *     responses:
     *       200:
     *         description: Inventory updated successfully
     *         content:
     *           application/json:
     *             schema:
     *               allOf:
     *                 - $ref: '#/components/schemas/Success'
     *                 - type: object
     *                   properties:
     *                     data:
     *                       $ref: '#/components/schemas/Inventory'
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
    update: [authenticate],
    
    /**
     * @swagger
     * /inventory/{id}:
     *   get:
     *     summary: Get Inventory by ID
     *     tags: [Inventory]
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *           format: objectId
     *         description: Inventory ID
     *         example: 507f1f77bcf86cd799439011
     *     responses:
     *       200:
     *         description: Inventory retrieved successfully
     *         content:
     *           application/json:
     *             schema:
     *               allOf:
     *                 - $ref: '#/components/schemas/Success'
     *                 - type: object
     *                   properties:
     *                     data:
     *                       $ref: '#/components/schemas/Inventory'
     *       400:
     *         $ref: '#/components/responses/BadRequest'
     *       404:
     *         $ref: '#/components/responses/NotFound'
     *       500:
     *         $ref: '#/components/responses/InternalServerError'
     */
    getById: [authenticate],
    
    /**
     * @swagger
     * /inventory:
     *   delete:
     *     summary: Delete one or multiple Inventory (soft delete)
     *     description: |
     *       Delete Inventory by providing a single ID or an array of IDs.
     *       Requires admin privileges.
     *     tags: [Inventory]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: query
     *         name: id
     *         required: true
     *         description: |
     *           Single Inventory ID as a string or multiple Inventory IDs as a JSON array string.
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
     *         description: Inventory deleted successfully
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
     *                           example: "Deleted 2 of 3 Inventory"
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
     *           - No Inventory IDs provided
     *           - Empty product ID list
     *           - Invalid Inventory ID format
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/Error'
     *             examples:
     *               noIds:
     *                 value:
     *                   success: false
     *                   message: "No Inventory IDs provided"
     *                   data: null
     *               emptyList:
     *                 value:
     *                   success: false
     *                   message: "Empty Inventory ID list"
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

const warehouseRoute = createControllerRoute("/warehouse", warehouse, {
    create: [authenticate],
    getAll: [authenticate],
    update: [authenticate],
    getById: [authenticate],
    delete: [authenticate],
})

const transactionsRoute = createControllerRoute("/transactions", masterInvoiceController, {

    
     /**
     * @swagger
     * /transactions:
     *   post:
     *     summary: Create a new Transaction
     *     tags: [Transaction]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/CreateTransaction'
     *           encoding:
     *             image:
     *               contentType: image/*
     *     responses:
     *       201:
     *         description: Transaction created successfully
     *         content:
     *           application/json:
     *             schema:
     *               allOf:
     *                 - $ref: '#/components/schemas/Success'
     *                 - type: object
     *                   properties:
     *                     data:
     *                       $ref: '#/components/schemas/Transaction'
     *       400:
     *         $ref: '#/components/responses/BadRequest'
     *       401:
     *         $ref: '#/components/responses/Unauthorized'
     *       403:
     *         $ref: '#/components/responses/Forbidden'
     *       500:
     *         $ref: '#/components/responses/InternalServerError'
     */
    create: [authenticate],

       /**
     * @swagger
     * /transactions:
     *   get:
     *     summary: Get all transactions with filtering and pagination
     *     tags: [Transaction]
     *     parameters:
     *       - $ref: '#/components/parameters/PageParam'
     *       - $ref: '#/components/parameters/LimitParam'
     *       - $ref: '#/components/parameters/IncludeInactiveParam'
     *       - $ref: '#/components/parameters/CategoryParam'
     *       - $ref: '#/components/parameters/SearchParam'
     *     responses:
     *       200:
     *         description: Transaction retrieved successfully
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
     *                         nventories:
     *                           type: array
     *                           items:
     *                             $ref: '#/components/schemas/Transaction'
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
     * /transactions/{id}:
     *   patch:
     *     summary: Update an transactions item
     *     tags: [Transaction]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *           format: objectId
     *         description: transactions ID
     *         example: 507f1f77bcf86cd799439011
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/UpdateTransaction'
     *           encoding:
     *             image:
     *               contentType: image/*
     *     responses:
     *       200:
     *         description: transactions updated successfully
     *         content:
     *           application/json:
     *             schema:
     *               allOf:
     *                 - $ref: '#/components/schemas/Success'
     *                 - type: object
     *                   properties:
     *                     data:
     *                       $ref: '#/components/schemas/Transaction'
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
    update: [authenticate],
       /**
     * @swagger
     * /transactions/{id}:
     *   get:
     *     summary: Get Transaction by ID
     *     tags: [Transaction]
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *           format: objectId
     *         description: Transaction ID
     *         example: 507f1f77bcf86cd799439011
     *     responses:
     *       200:
     *         description: Transaction retrieved successfully
     *         content:
     *           application/json:
     *             schema:
     *               allOf:
     *                 - $ref: '#/components/schemas/Success'
     *                 - type: object
     *                   properties:
     *                     data:
     *                       $ref: '#/components/schemas/Transaction'
     *       400:
     *         $ref: '#/components/responses/BadRequest'
     *       404:
     *         $ref: '#/components/responses/NotFound'
     *       500:
     *         $ref: '#/components/responses/InternalServerError'
     */
    getById: [authenticate],
        /**
     * @swagger
     * /transactions:
     *   delete:
     *     summary: Delete one or multiple Transactions (soft delete)
     *     description: |
     *       Delete Transactions by providing a single ID or an array of IDs.
     *       Requires admin privileges.
     *     tags: [Transaction]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: query
     *         name: id
     *         required: true
     *         description: |
     *           Single Transaction ID as a string or multiple Transaction IDs as a JSON array string.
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
     *         description: Transaction deleted successfully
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
     *                           example: "Deleted 2 of 3 Transaction"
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
     *           - No Inventory IDs provided
     *           - Empty product ID list
     *           - Invalid Inventory ID format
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

const cartRoute = createControllerRoute("/cart", cartController, {
    create: [authenticate],
    getAll: [authenticate],
    update: [authenticate],
    getById: [authenticate],
    delete: [authenticate],
})

const reviewRoute = createControllerRoute("/review", reviewController, {
    create: [authenticate],
    getAll: [authenticate],
    update: [authenticate],
    getById: [authenticate],
    delete: [authenticate],
})

const orderRoute = createControllerRoute("/order", orderController, {
    getAll: [authenticate],
    update: [authenticate],
    delete: [authenticate],
})


const couponRoute = createControllerRoute("/coupon", couponController, {
    create: [authenticate],
    getAll: [authenticate],
    update: [authenticate],
    getById: [authenticate],
    delete: [authenticate],
})

const couponListRoute = createControllerRoute("/coupons-list", couponListController, {
    create: [authenticate],
    getAll: [authenticate],
    update: [authenticate],
    getById: [authenticate],
    delete: [authenticate],
})

router.get("/myorder", authenticate, orderController.myOrders);
router.get("/prdtoreview", authenticate, orderController.productToberevied);
router.get("/myreview", authenticate, reviewController.myReview);
router.get("/mycart", authenticate, cartController.myCart);
router.post("/removeproductfroncart/:id", authenticate, cartController.removeProductFromCart);
router.get("/productbyslug/:slug",  product.getBySlug);
router.get("/productbycatslug/:slug",  product.getByCategorySlug);
router.get("/productcategorybyslug/:slug",  productCategory.getBySlug);
router.get("/myproducts/",authenticate,  product.getMyProducts);

router.use(categoryRoute);
router.use(brandRoute);
router.use(productRoute);
router.use(inventoryRoute);
router.use(warehouseRoute);
router.use(transactionsRoute);
router.use(cartRoute);
router.use(orderRoute);
router.use(reviewRoute);
router.use(couponRoute);
router.use(couponListRoute);

export default router;
