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
import { userController, permissionController } from "../controller/common.controller";
import {notificationController} from "../controller/notification.controller";
import constants from "../constants";
import { checkPermission } from "../middleware/permission.middleware";

const { PERMISSIONMODULES, PERMISSIONSUBMODULES } = constants;
const router = Router();

// User Routes 
const userRouter = createControllerRoute("/user", userController, {
 /**
 * @swagger
 * /user:
 *   get:
 *     summary: Get all users
 *     tags: [Users]
 *     parameters:
 *       - $ref: '#/components/parameters/PageParam'
 *       - $ref: '#/components/parameters/LimitParam'
 *     responses:
 *       200:
 *         description: Users retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/User'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
  getAll: [authenticate],
  /**
 * @swagger
 * /user/{id}:
 *   get:
 *     summary: Get user by ID
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *         example: 507f1f77bcf86cd799439011
 *     responses:
 *       200:
 *         description: User retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/User'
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
 * /user/{id}:
 *   patch:
 *     summary: Partially update a user
 *     description: Update specific fields of a user. Regular users can only update their own profile, admins can update any user.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: objectId
 *         description: MongoDB ObjectId of the user to update
 *         example: 507f1f77bcf86cd799439011
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateUser'
 *             examples:
 *             basicUpdate:
 *               summary: Basic profile update
 *               value:
 *                 name: "John Updated"
 *                 phone: "+1234567890"
 *             adminUpdate:
 *               summary: Admin updating user role
 *               value:
 *                 role: "admin"
 *                 isActive: true
 *     responses:
 *       200:
 *         description: User updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/User'
 *             examples:
 *               successResponse:
 *                 value:
 *                   success: true
 *                   message: "User updated successfully"
 *                   data:
 *                     _id: "507f1f77bcf86cd799439011"
 *                     name: "John Updated"
 *                     email: "john@example.com"
 *                     role: "user"
 *                     isActive: true
 *                     createdAt: "2023-01-01T00:00:00.000Z"
 *                     updatedAt: "2023-01-02T00:00:00.000Z"
 *       400:
 *         description: |
 *           Bad Request - Possible reasons:
 *           - Invalid user ID format
 *           - Validation error on update fields
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             examples:
 *               invalidId:
 *                 value:
 *                   success: false
 *                   message: "Invalid user ID format"
 *                   data: 
 *                     providedId: "invalid-id"
 *               validationError:
 *                 value:
 *                   success: false
 *                   message: "Validation failed"
 *                   data:
 *                     errors:
 *                       name: "Name is required"
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       403:
 *         description: Forbidden - User trying to update another user's profile without admin privileges
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "Access denied. You can only update your own profile."
 *               data: null
 *       404:
 *         description: User not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             example:
 *               success: false
 *               message: "User not found"
 *               data: null
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
  update: [authenticate],
  
/**
 * @swagger
 * /user:
 *   delete:
 *     summary: Delete one or multiple users (soft delete)
 *     description: |
 *       Delete users by providing a single ID or an array of IDs.
 *       Requires admin privileges.
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         description: |
 *           Single user ID as a string or multiple user IDs as a JSON array string.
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
 *         description: Users deleted successfully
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
 *                           example: "Deleted 2 of 3 users"
 *                         results:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               status:
 *                                 type: string
 *                                 enum: [deleted, not_found, error]
 *                                 example: "deleted"
 *                               userId:
 *                                 type: string
 *                                 example: "507f1f77bcf86cd799439011"
 *                               error:
 *                                 type: string
 *                                 example: "Error message if status is error"
 *       400:
 *         description: |
 *           Bad Request - Possible reasons:
 *           - No user IDs provided
 *           - Empty user ID list
 *           - Invalid user ID format
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             examples:
 *               noIds:
 *                 value:
 *                   success: false
 *                   message: "No user IDs provided"
 *                   data: null
 *               emptyList:
 *                 value:
 *                   success: false
 *                   message: "Empty user ID list"
 *                   data: null
 *               invalidFormat:
 *                 value:
 *                   success: false
 *                   message: "Invalid user ID format"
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
});

/**
 * @swagger
 * /profile:
 *   get:
 *     summary: Get current user profile
 *     tags: [Users]
  *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data: { $ref: '#/components/schemas/User' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       500: { $ref: '#/components/responses/InternalServerError' }
 */
router.get("/profile", authenticate, userController.getProfile);

// auth routes 

/**
 * @swagger
 * /login:
 *   post:
 *     summary: Login user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email: { type: string, format: email, example: john.doe@example.com }
 *               password: { type: string, example: password123 }
 *             required: [email, password]
 *     responses:
 *       200:
 *         description: Login successful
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
 *                         user: { $ref: '#/components/schemas/User' }
 *                         tokens: { $ref: '#/components/schemas/Authentication' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       500: { $ref: '#/components/responses/InternalServerError' }
 */
router.post("/login", userController.login);


/**
 * @swagger
 * /signup:
 *   post:
 *     summary: User signup
 *     description: Registers a new user.
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       201:
 *         description: User created successfully
 *       400:
 *         description: Invalid input
 */
router.post("/signup",  userController.register);

/**
 * @swagger
 * /change-password:
 *   post:
 *     summary: Change the logged-in user's password
 *     description: >
 *       Allows an authenticated user to change their password by providing the
 *       current password and a new password.
 *     tags:
 *       - Authentication
 *     security:
 *       - bearerAuth: []     # requires a valid JWT access token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - oldPassword
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: john.doe@example.com
 *                 description: Registered email of the user
 *               oldPassword:
 *                 type: string
 *                 format: password
 *                 example: OldPass@123
 *                 description: Current password
 *               password:
 *                 type: string
 *                 format: password
 *                 example: NewPass@456
 *                 description: New password to set
 *     responses:
 *       200:
 *         description: Password changed successfully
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
 *                         user:
 *                           $ref: '#/components/schemas/User'
 *                         tokens:
 *                           $ref: '#/components/schemas/Authentication'
 *       400:
 *         description: Validation error or incorrect old password
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/responses/BadRequest'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.post(
  "/change-password",
  authenticate,
  userController.changePassword
);


/**
 * @swagger
 * /forgot-password:
 *   post:
 *     summary: Send password reset OTP to registered email
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: user@example.com
 *     responses:
 *       200:
 *         description: Password reset OTP sent successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *       400:
 *         description: Invalid email or user not found
 *       404: { $ref: '#/components/responses/NotFound' }
 *       500: { $ref: '#/components/responses/InternalServerError' }
 */
router.post('/forgot-password', userController.forgotPassword);



/**
 * @swagger
 * /verifyOTP/{token}:
 *   post:
 *     summary: Verify OTP using token
 *     tags:
 *       - Authentication
 *     parameters:
 *       - in: path
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *         description: OTP verification token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - otp
 *             properties:
 *               otp:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: OTP verified successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *       400:
 *         description: Invalid or expired OTP
 *       404: { $ref: '#/components/responses/NotFound' }
 *       500: { $ref: '#/components/responses/InternalServerError' }
 */

router.post("/verifyOTP/:token",userController.verifyOTP as any,);

/**
 * @swagger
 * /reset-password:
 *   post:
 *     summary: Reset user password
 *     tags:
 *       - Authentication
  *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - oldPassword
 *               - newPassword
 *             properties:
 *               oldPassword:
 *                 type: string
 *                 example: "OldPassword@123"
 *               newPassword:
 *                 type: string
 *                 example: "NewPassword@123"
 *     responses:
 *       200:
 *         description: Password reset successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       400:
 *         description: Invalid password or validation error
 *       500: { $ref: '#/components/responses/InternalServerError' }
 */
router.post(
  "/reset-password",
  authenticate,
  userController.resetPassword as any
);



// notification routes
const notificationRoute = createControllerRoute("/notification", notificationController, {
   /**
     * @swagger
     * /notification:
     *   get:
     *     summary: Get all Notifications
     *     tags: [Notification]
     *     parameters:
     *       - $ref: '#/components/parameters/PageParam'
     *       - $ref: '#/components/parameters/LimitParam'
     *       - $ref: '#/components/parameters/IncludeInactiveParam'
     *     responses:
     *       200:
     *         description: Notification retrieved successfully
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
     *                         Notifications:
     *                           type: array
     *                           items:
     *                             $ref: '#/components/schemas/Notification'
     *                         pagination:
     *                           $ref: '#/components/schemas/Pagination'
     *       400:
     *         $ref: '#/components/responses/BadRequest'
     *       500:
     *         $ref: '#/components/responses/InternalServerError'
     */

  getAll: [authenticate],
  getById: [authenticate],
  
     /**
     * @swagger
     * /notification:
     *   post:
     *     summary: Create a new Notification
     *     tags: [Notification]
     *     security:
     *       - bearerAuth: []
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/CreateNotification'
     *           encoding:
     *             image:
     *               contentType: image/*
     *     responses:
     *       201:
     *         description: Notification created successfully
     *         content:
     *           application/json:
     *             schema:
     *               allOf:
     *                 - $ref: '#/components/schemas/Success'
     *                 - type: object
     *                   properties:
     *                     data:
     *                       $ref: '#/components/schemas/Notification'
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
     * /notification/{id}:
     *   patch:
     *     summary: Update a category
     *     tags: [Notification]
     *     security:
     *       - bearerAuth: []
     *     parameters:
     *       - in: path
     *         name: id
     *         required: true
     *         schema:
     *           type: string
     *           format: objectId
     *         description: Notification ID
     *         example: 507f1f77bcf86cd799439011
     *     requestBody:
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/UpdateNotification'
     *           encoding:
     *             image:
     *               contentType: image/*
     *     responses:
     *       200:
     *         description: Notification updated successfully
     *         content:
     *           application/json:
     *             schema:
     *               allOf:
     *                 - $ref: '#/components/schemas/Success'
     *                 - type: object
     *                   properties:
     *                     data:
     *                       $ref: '#/components/schemas/Notification'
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
  delete: [authenticate],
});

router.patch("/bulkread", authenticate, notificationController.bulKUpdate);
router.get("/superid", authenticate, userController.superId);


// permission routes 
const permissionRoute = createControllerRoute("/permission",permissionController,{
     create:[authenticate],
     update:[authenticate],
     getById:[authenticate],
 })



router.use(userRouter);
router.use(notificationRoute);
router.use(permissionRoute);

export default router;
