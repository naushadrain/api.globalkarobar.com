import { Request, Response } from "express";
import mongoose, { FilterQuery } from "mongoose";
import { IUser, AuthenticatedRequest} from "../types/common/user.types";
import { User, ArchivedUser } from "../model/common/user.model";
import {OrganizationModel  } from "../model/common/organization.model";
import {IOrganization  } from "../types/common/organization.types";
import { formatResponse } from "../utilities/formatRes";
import { 
  hashPassword, 
  generateVerificationCode, 
  generateToken 
} from "../utilities/auth";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import constants from "../constants";
import Logger from "../../utils/logUtils";
import {
  sendVerificationEmail
} from "../utilities/nodeMailer"
import crypto from "crypto";
import { createUserPermissions } from "../utilities/createPermission";
import { Permission } from "../model/common/permission.model";
import helper from "../utilities/permissionHelpers";
import { uploadBase64Image } from "../utilities/rustfsHandler";

const buildQuery = (query: any):any => {
  const {
    page = 1,
    limit = 10,
    role,
    multiroles,
    isActive,
    search,
    startDate,
    endDate,
    subject,
    ...rest
  } = query;

  const filter: FilterQuery<IUser> = {};
  if (role) filter.role = role;
  filter.isArchived = false;

  if (isActive !== undefined) filter.isActive = isActive;
  if (startDate && endDate) {
    filter.createdAt = {
      $gte: new Date(startDate),
      $lte: new Date(endDate),
    };
  }
  const parsedRoles = Array.isArray(multiroles)
    ? multiroles
    : JSON.parse(multiroles || "[]");

  if (parsedRoles) {
    if (Array.isArray(parsedRoles) && parsedRoles.length) {
      if (parsedRoles.length) {
        filter["role"] = { $in: parsedRoles };
      }
    } else if (typeof parsedRoles === "string" && parsedRoles.trim() !== "") {
      filter["role"] = parsedRoles.trim();
    }
  }

  if (search) {
    filter.$or = [
      { "commonInfo.personalInfo.fullName": { $regex: search, $options: "i" } },
      { "commonInfo.contactInfo.phone.primaryPhone": { $regex: search, $options: "i" } },
      { "commonInfo.contactInfo.phone.secondaryPhone": { $regex: search, $options: "i" } },
      { "commonInfo.personalInfo.dob": { $regex: search, $options: "i" } },
      // { "commonInfo.personalInfo.gender": { $regex: search, $options: "i" } },
      { "commonInfo.personalInfo.language": { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }

  // Add any additional filters
  Object.keys(rest).forEach((key) => {
    filter[key] = rest[key];
  });

  return {
    filter,
    options: {
      skip: (Number(page) - 1) * Number(limit),
      limit: Number(limit),
    },
  };
};

const organizationController = {
  create: async (req: any, res: Response) => {
    try {
      const data = req.body as IOrganization;
      const {organizationLogo,  ...requestData } = data; 

      let finalImageUrl = organizationLogo || null;
      if (organizationLogo && organizationLogo.trim() !== "") {
          const { url } = await uploadBase64Image(organizationLogo);
          finalImageUrl = url;
      }
      const result = await OrganizationModel.create({
        ...requestData,
        organizationLogo:finalImageUrl,
        createdBy: req.user?.id,
      });

      return formatResponse(
        res,
        201,
        true,
        "Organization Created",
        result
      );
    } catch (error) {
      Logger.error("Organization Creation error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to Create Organization",
        error
      );
    }
  },
  getAll: async (req: any, res: Response) => {
    try {
      const { limit = "20", page = "1", search, ...rest } = req.query;
      const limittt = Math.max(parseInt(limit, 10), 1); 
      const currentPage = Math.max(parseInt(page, 10), 1); 
      const skip = (currentPage - 1) * limittt;       
      const query: any = {};
      Object.keys(rest).forEach((key) => {
        query[key] = rest[key];
      });


      const totalData = await OrganizationModel.countDocuments(query);
      const result = await OrganizationModel.find(query)
        .sort("-createdAt")
        .skip(skip)
        .limit(limittt);

        const response = {
          data: result,
          pagination: {
            total:totalData,
            page: currentPage,
            limit: limittt || totalData,
            pages: limittt ? Math.ceil(totalData / limittt) : 1,
          },
        };

      return formatResponse(
        res,
        200,
        true,
        "Organization fetched",
        response
      );
    } catch (error) {
      Logger.error("Organization fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Organization",
        error
      );
    }
  },
  getById: async (req: any, res: Response) => {
    try {
      const result = await OrganizationModel.findById(
        req.params.id
      )

      if (!result)
        return formatResponse(res, 404, false, "Organization not found");

      return formatResponse(
        res,
        200,
        true,
        "Organization fetched",
        result
      );
    } catch (error) {
      Logger.error("Organization fetch error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to fetch Organization",
        error
      );
    }
  },
  update: async (req: any, res: Response) => {
    try {
      const { organizationLogo, ...updateData } = req.body;

        const oldData = await OrganizationModel.findById(req.params.id);
        if (!oldData) {
          formatResponse(res, 404, false, "Organization Not Found");
          return;
        }

        let finalCoverImage = oldData.organizationLogo || null;
        if (organizationLogo) {
          if (organizationLogo.startsWith("data:")) {
            const { url } = await uploadBase64Image(organizationLogo);
            finalCoverImage = url;
          } else {
            finalCoverImage = organizationLogo; // already URL
          }
        }
   
      const result = await OrganizationModel.findByIdAndUpdate(
        req.params.id,
        { ...updateData, organizationLogo: finalCoverImage },
        {
          new: true,
        }
      );

      if (!result)
        return formatResponse(res, 404, false, "Organization not found");

      return formatResponse(
        res,
        200,
        true,
        "Organization updated",
        result
      );
    } catch (error) {
      Logger.error("Organization update error:", error);
      return formatResponse(
        res,
        500,
        false,
        "Failed to update Organization",
        error
      );
    }
  },
  delete: async (req: any, res: Response) => {
    try {
      const { id } = req.query;
      const multiId: string[] = Array.isArray(id) ? id : JSON.parse(id || "[]");
      const submissionPromises = multiId.map(async (id) => {
        const res = await OrganizationModel.findById(id);
        if (!res) {
          console.warn(`ID ${id} not found.`);
          return null; 
        }
        return res.deleteOne();
      });
  
      const results = await Promise.all(submissionPromises);
      return formatResponse(res, 200, true, `You have Deleted ${results.filter(Boolean).length} data`);
  
    } catch (error) {
      Logger.error("Deletion error:", error);
      return formatResponse(res, 500, false, "Failed to delete");
    }
  }, 
};

const userController = {
  login: async (req: Request, res: Response) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return formatResponse(res, 400, false, "Email/Phone and password are required.");
    }

    // Detect email vs phone
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(username);
    const isPhone = /^\d{7,15}$/.test(username); // adjust length if needed

    if (!isEmail && !isPhone) {
      return formatResponse(res, 400, false, "Invalid email or phone number.");
    }
    // Build query
    const query = isEmail
      ? { email: username.toLowerCase() }
      : { phone: Number(username) };

    const user = await User.findOne(query).lean();

    if (!user) {
      return formatResponse(res, 400, false, "User not found.");
    }

    if (user?.isActive === false || user?.isArchived === true) {
      return formatResponse(
        res,
        403,
        false,
        "User not active. Please contact administrator."
      );
    }

    if (!user.password) {
      return formatResponse(res, 400, false, "Password not set for this account.");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return formatResponse(res, 401, false, "Invalid credentials.");
    }

    const token = jwt.sign(
      {
        id: user._id,
        email: user.email || null,
        phone: user.phone || null,
        role: user.role,
        isSuperAdmin: user.role === constants.USERROLE.SUPERADMIN,
        organization: user.organization || null,
      },
      constants.JWT_SECRET,
      { expiresIn: "15d" }
    );

    const permissions = await Permission.find({ user: user._id }).lean();

    return formatResponse(res, 200, true, "Login successful.", {
      token,
      user: {
        id: user._id,
        fullName: user?.commonInfo?.personalInfo?.fullName || null,
        role: user.role,
        organization: user.organization || null,
        email: user.email || null,
        phone: user.phone || null,
        profileImage: user?.identityInformation?.profileImage || null,
      },
      permissions: helper.decodePermissionObject(permissions)[0] || {},
    });
  } catch (error) {
    Logger.error("Login error:", error);
    return formatResponse(res, 500, false, "Error logging in.");
  }
  },
  register: async (req: any, res: Response) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { organizationInformation, ...data } = req.body as IUser;
    const userId = req.user?.id || null;
    const organization = req?.user?.organization || null;

    if (!data.email) {
      return formatResponse(res, 400, false, "Email is required.");
    }

    if (!data.role) {
      return formatResponse(res, 400, false, "Role is required.");
    }

    const existingUser = await User.findOne({ email: data.email });
    if (existingUser) {
      return formatResponse(res, 400, false, "User already exists.");
    }

    let organizationData: any = null;

    if (organizationInformation?.organizationName) {
      const organizationExist = await OrganizationModel.findOne({
        organizationName: organizationInformation.organizationName,
      });

      if (organizationExist) {
        return formatResponse(res, 400, false, "Organization already exists.");
      }

      let organizationLogoUrl = organizationInformation?.organizationLogo || null;
      if (organizationInformation?.organizationLogo && organizationInformation?.organizationLogo.trim() !== "") {
          const { url } = await uploadBase64Image(organizationInformation?.organizationLogo);
          organizationLogoUrl = url;
       }

      organizationData = await OrganizationModel.create(
        [
          {
            ...organizationInformation,
            organizationLogo:organizationLogoUrl,
            createdBy: userId,
          },
        ],
        { session }
      );

      organizationData = organizationData[0];
    }

    const personalInfo = data?.commonInfo?.personalInfo || {};
    const contactInfo = data?.commonInfo?.contactInfo || {};

    const fullName = personalInfo.fullName?.trim() || "UNKNOWN";
    const contactNo =
      contactInfo?.residenceAddress?.contactNo || "0000000000";

    const namePrefix = fullName.substring(0, 3).toUpperCase();
    const phoneSuffix = contactNo.slice(-4);
    const roleCode = data.role.charAt(0).toUpperCase();

    const employeeNo = `${roleCode}${namePrefix}${phoneSuffix}`;

    const rawPassword = data.password || "defaultPassword";
    const hashedPassword = await hashPassword(rawPassword);

    let profileImage = null;
    if (data?.identityInformation?.profileImage) {
      const uploadResult = await uploadBase64Image(data.identityInformation.profileImage);
      profileImage = uploadResult.url;
    }

    const user = await User.create(
      [
        {
          ...data,
          organization: organizationInformation
            ? organizationData?._id
            : organization,
          password: hashedPassword,
          employeeNo,
          createdBy: userId,
          identityInformation:{
            ...data.identityInformation,
            profileImage
          },
          commissionRate: 0,
          isActive: false, // Set to false until email verification
        },
      ],
      { session }
    );

    if (!user[0]?._id) {
      throw new Error("User creation failed");
    }

    await createUserPermissions(
      user[0]._id.toString(),
      user[0].role
    );

    await session.commitTransaction();
    session.endSession();

    return formatResponse(
      res,
      201,
      true,
      "User registered successfully.",
      user[0]
    );
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    Logger.error("Registration error:", error);
    return formatResponse(res, 500, false, "Registration failed.");
  }
  },
  changePassword: async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { username, oldPassword, password } = req.body;

      if (!username || !oldPassword || !password) {
        return formatResponse(res, 400, false, "Username, old password and new password are required");
      }

      const user = await User.findOne({
        $or: [
          { email: username },
          { contactNumber: username },
        ],
      });

      if (!user) {
        return formatResponse(res, 404, false, "User not found");
      }

      if (!user.password) {
        return formatResponse(res, 400, false, "User password is missing");
      }

      // ✅ Compare old password (await is important)
      const isPasswordValid = await bcrypt.compare(
        oldPassword,
        user.password
      );

      if (!isPasswordValid) {
        return formatResponse(res, 400, false, "Old password is incorrect");
      }

      // ✅ Hash new password
      const hashedPassword = await bcrypt.hash(password, 10);
      user.password = hashedPassword;

      await user.save();

      return formatResponse(res, 200, true, "Password changed successfully");
    } catch (error) {
      return formatResponse(
        res,
        500,
        false,
        "Error changing password",
        error
      );
    }
  },
  forgotPassword :async (req: Request, res: Response) => {
    try {
        const {email} = req.body;
        if (!email) {
            formatResponse(res, 400, false, "Email is required");
            return;
        }
        const user = await User.findOne({email});
        if (!user) {
            formatResponse(res, 400, false, "User not found");
            return;
        }
        // Generate verification code for email verification
        const verificationToken = generateVerificationCode();
        const resetToken = crypto.randomBytes(40).toString("hex");
        // Set both tokens with expiry
        user.verificationToken = verificationToken;
        user.verificationTokenExpiresAt = new Date(
            Date.now() + 24 * 60 * 60 * 1000,
        ); // 24 hours
        user.resetPasswordToken = resetToken;
        user.resetPasswordTokenExpiresAt = new Date(
            Date.now() + 48 * 60 * 60 * 1000,
        );
        await user.save();
        await sendVerificationEmail(email, verificationToken);
        formatResponse(res, 200, true, "Email sent successfully");
        return;
    } catch (error) {
        console.error(error);
        formatResponse(res, 500, false, "Internal server error", error);
        return;
    }
  },
  verifyOTP : async (req: Request, res: Response) => {
    try {
        const {token} = req.params;
        const user = await User.findOne({
            verificationToken: token,
            verificationTokenExpiresAt: {$gt: Date.now()},
        });

        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired reset token, or email not verified",
            });
        }

        user.verificationToken = undefined;
        const jwtToken = generateToken(user);
        return res.status(200).json({
            success: true,
            message: "Token Verified successfully.",
            data: jwtToken,
        });
    } catch (error) {
        console.error(error);
        formatResponse(res, 500, false, "Internal server error", error);
        return;
    }
  },
  resetPassword: async (req: any, res: Response) => {
    try {
        const {newPassword} = req.body;
        const userId = req.user?.id;
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        const user = await User.findByIdAndUpdate(userId, {
            password: hashedPassword,
        });
        if (!user) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired reset token, or email not verified",
            });
        }
        return res.status(200).json({
            success: true,
            message: "Password reset successfully.",
        });
    } catch (error) {
        console.error(error);
        formatResponse(res, 500, false, "Internal server error", error);
        return;
    }
  },
  delete: async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.query;
      if (!id) {
        return formatResponse(res, 400, false, "No user IDs provided");
      }
      const multiId: string[] = Array.isArray(id)
          ? id
          : JSON.parse(id as string || "[]");
      if (multiId.length === 0) {
        return formatResponse(res, 400, false, "Empty user ID list");
      }
      const submissionPromises = multiId.map(async (userId) => {
        const user = await User.findById(userId);
        if (!user) {
          Logger.warn(`User not found: ${userId}`);
          return null;
        }
        try {
          const userObject = user.toObject();
          // await ArchivedUser.create(userObject);
          await User.findByIdAndDelete(userId);
          return user;
        } catch (archiveError) {
          Logger.error(`Archive/deletion failed for user ${userId}:`, archiveError);
          return null;
        }
      });

      const results = await Promise.all(submissionPromises);
      const archivedCount = results.filter(Boolean).length;

      return formatResponse(
          res,
          archivedCount > 0 ? 200 : 404,
          archivedCount > 0,
          `Archived ${archivedCount} out of ${multiId.length} users`
      );

    } catch (error) {
      Logger.error("Bulk deletion error:", error);
      return formatResponse(res, 500, false, "Failed to delete users");
    }
  },
  getAll: async (req: AuthenticatedRequest, res: Response) => {
    try {
      const organization = req?.user?.organization || null;
      const queryObj = { ...req.query };
      delete queryObj.documents;
      const { filter, options } = buildQuery(queryObj);

      if (!req.user?.isSuperAdmin) {
        if (filter.role) {
          filter.role = filter.role;
        }
        filter.$and = [{ role: { $ne: constants.USERROLE.SUPERADMIN } }];
      }
      // if (organization !== null) {
      //   filter.organization = organization;
      // }

      const skip = req.query.page ? options.skip : 0;
      const limit = req.query.limit ? options.limit : 0;

      let query = User.find(filter)
          .select("-password")
          .sort("-createdAt")
          .populate("updatedBy", "name email")
          .populate("organization", "organizationName address owner contactNo email website organizationLogo establishedDate PAN")
          .lean();

      if (limit > 0) {
        query = query.skip(skip).limit(limit);
      }
      const users = await query;
      const total = await User.countDocuments(filter);

      formatResponse(res, 200, true, "Users fetched successfully", {
        users,
        pagination: {
          total,
          page: Number(req.query.page) || 1,
          limit: limit || total,
          pages: limit ? Math.ceil(total / limit) : 1,
        },
      });
    } catch (error) {
      formatResponse(res, 500, false, "Error fetching users", error);
    }
  },
  getById: async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = await User.findById(req.params.id)
        .select("-password")
        .populate("organization", "organizationName address owner contactNo email website organizationLogo establishedDate PAN")
        .populate("updatedBy", "name email")

      if (!user) {
        return formatResponse(res, 404, false, "User not found");
      }

      formatResponse(res, 200, true, "User fetched successfully", user);
    } catch (error) {
      formatResponse(res, 500, false, "Error fetching user", error);
    }
  },
  superId: async (req: AuthenticatedRequest, res: Response) => {
    try {
      const user = await User.find({
              role:"SUPERADMIN"
         })
      if (!user) {
        return formatResponse(res, 404, false, "Super user not found");
      }
      const superUserId= user?.[0]?._id

      formatResponse(res, 200, true, "Super userid fetched successfully", superUserId);
    } catch (error) {
      formatResponse(res, 500, false, "Error fetching user", error);
    }
  },

 update: async (req: any, res: Response) => {
  try {
    const userId = req.params.id;
    if (!userId) {
      return formatResponse(res, 400, false, "User Id is required");
    }
    const authUserId = req.user?.id;
    const isSuperAdmin = req.user?.isSuperAdmin;

    if (authUserId === userId && !isSuperAdmin &&  req.body.commissionRate) {
      return formatResponse(res, 403, false, "You cannot update your own commission rate");
    }

    const updateData = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return formatResponse(res, 404, false, "User not found");
    }

    const updateQuery: any = {};

    // ✅ Handle profile image safely
    let profileImageLink =
      user?.identityInformation?.profileImage || null;

    const newProfileImage =
      updateData?.identityInformation?.profileImage;

    if (
      newProfileImage &&
      typeof newProfileImage === "string" &&
      newProfileImage.startsWith("data:")
    ) {
      const uploadResult = await uploadBase64Image(newProfileImage);
      profileImageLink = uploadResult?.url || profileImageLink;
    }

    if (profileImageLink) {
      updateQuery["identityInformation.profileImage"] = profileImageLink;
    }

    // ✅ Avoid overwriting full nested object
    if (updateData.identityInformation) {
      Object.keys(updateData.identityInformation).forEach((key) => {
        if (key !== "profileImage") {
          updateQuery[`identityInformation.${key}`] =
            updateData.identityInformation[key];
        }
      });
    }

    // ✅ Add remaining top-level fields
    Object.keys(updateData).forEach((key) => {
      if (key !== "identityInformation") {
        updateQuery[key] = updateData[key];
      }
    });

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updateQuery },
      { new: true, runValidators: true }
    );

    return formatResponse(
      res,
      200,
      true,
      "User updated successfully",
      updatedUser
    );
  } catch (error) {
    Logger.error("Update error:", error);
    return formatResponse(res, 500, false, "Update failed", error);
  }
},
  getProfile: async (req: any, res: Response) => {
    try {
      const userId = req.user?.id;
      if (!userId) {
         return formatResponse(res, 404, false, "User Id is required");
      }
      const user = await User.findById(userId)
         .select("-password")
         .populate("organization", "organizationName address owner contactNo email website organizationLogo establishedDate PAN")
      if (!user) {
         return formatResponse(res, 404, false, "User not found");
      }
      return formatResponse(
      res,
      200,
      true,
      "User information fetched successfully",
      user
    );
    } catch (error) {
      Logger.error("Error retrieving profile:", error);
      return formatResponse(res, 500, false, "User not found...", error);
    }
  },
};

const permissionController = {
  getAll: async (req: AuthenticatedRequest, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;

      const [permissions, total] = await Promise.all([
        Permission.find()
          .skip((page - 1) * limit)
          .limit(limit)
          .populate("user", "email commonInfo role")
          .lean()
          .exec(),
        Permission.countDocuments(),
      ]);
      // Decode permissions
      const decodedPermissions =
        helper.decodePermissionObject(permissions);

      return formatResponse(
        res,
        200,
        true,
        "Permissions retrieved successfully",
        {
          decodedPermissions,
          pagination: {
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalItems: total,
            itemsPerPage: limit,
          },
        }
      );
    } catch (error) {
      Logger.error("Error in getAllPermissions:", error);
      return formatResponse(res, 500, false, "Error retrieving permissions");
    }
  },
  getById: async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      if (!constants.objectIdRegex.test(id)) {
        return formatResponse(res, 400, false, "Invalid user ID format");
      }
      const permission = await Permission.find({ user: id })
        .populate("user", "email commonInfo role")
        .lean()
        .exec();
      if (!permission || permission.length === 0) {
        return formatResponse(res, 404, false, "Permission not found");
      }
      const decodedPermission = helper.decodePermissionObject(permission);
      return formatResponse(
        res,
        200,
        true,
        "Permission retrieved successfully",
        decodedPermission
      );
    } catch (error) {
      Logger.error("Error in getPermissionById:", error);
      return formatResponse(
        res,
        500,
        false,
        "Error retrieving permission",
        error
      );
    }
  },
  update: async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      if (!constants.objectIdRegex.test(id)) {
        return formatResponse(res, 400, false, "Invalid user ID format");
      }
      const validatedData = (req.body);
      // Get existing permission document
      const existingPermission = await Permission.findOne({ user: id });
      if (!existingPermission) {
        return formatResponse(res, 404, false, "Permission not found");
      }

      // Create a map of existing modules for easier lookup
      const existingModulesMap = new Map(
        existingPermission.module.map((module) => [module.name, module])
      );

      // Process each module in the update request
      const updatedModules = validatedData.module.map((newModule: any) => {
        const existingModule = existingModulesMap.get(newModule.name);

        const processedModule: any = {
          name: newModule.name,
          permissionKey: newModule.permissionKey,
          permissions: Array.isArray(newModule.permissions)
            ? helper.convertPermissionsToBitmask(newModule.permissions)
            : existingModule?.permissions || 0,
        };

        // Handle submodules
        if (newModule.subModule) {
          const existingSubModulesMap = new Map(
            existingModule?.subModule?.map((sub) => [sub.name, sub]) || []
          );

          // Process each submodule in the update request
          const updatedSubModules = newModule.subModule.map((newSub: any) => {
            const existingSubModule = existingSubModulesMap.get(newSub.name);

            return {
              name: newSub.name,
              permissionKey: newSub.permissionKey,
              permissions: Array.isArray(newSub.permissions)
                ? helper.convertPermissionsToBitmask(newSub.permissions)
                : existingSubModule?.permissions || 0,
            };
          });

          // Preserve existing submodules that aren't being updated
          if (existingModule?.subModule) {
            existingModule.subModule.forEach((existingSub) => {
              if (
                !updatedSubModules.find((sub:any) => sub.name === existingSub.name)
                
              ) {
                updatedSubModules.push(existingSub);
              }
            });
          }

          processedModule.subModule = updatedSubModules;
        } else if (existingModule?.subModule) {
          processedModule.subModule = existingModule.subModule;
        } else {
          processedModule.subModule = [];
        }

        return processedModule;
      });

      // Preserve existing modules that aren't being updated
      existingPermission.module.forEach((existingMod) => {
        if (!updatedModules.find((m: any) => m.name === existingMod.name)) {
          updatedModules.push(existingMod);
        }
      });

      // Update the permission document
      const updatedPermission = await Permission.findOneAndUpdate(
        { user: id },
        { $set: { module: updatedModules } },
        {
          new: true,
          lean: true,
        }
      ).populate("user", "name email");

      return formatResponse(
        res,
        200,
        true,
        "Permission updated successfully",
        updatedPermission
      );
    } catch (error) {
      Logger.error("Error in updatePermission:", error);
      return formatResponse(
        res,
        500,
        false,
        "Error updating permission",
        error
      );
    }
  },
};

export {
  organizationController,
  userController,
  permissionController,
}
