// import jwt from "jsonwebtoken";
// import { Response, NextFunction } from "express";
// import constants from "../constants";
// import { formatResponse } from "../utilities/formatRes";
// import { IUser } from "../types/common/user.types";

// //* Middleware to protect routes
// const authenticate = (
//   req: any,
//   res: Response,
//   next: NextFunction
// ) => {
//   const token = req.headers.authorization?.split(" ")[1];

//   if (!token) {
//     formatResponse(res, 401, false, "Authentication required.");
//     return;
//   }

//   try {
//     const decoded = jwt.verify(token, constants.JWT_SECRET) as Partial<IUser>;
//     req.user = decoded;
//     next();
//   } catch (error) {
//     res.status(403).json({
//       message: "Invalid token.",
//       error: error instanceof Error ? error.message : "Unknown error",
//     });
//   }
// };

// export default {
//   authenticate,
// };



import jwt from "jsonwebtoken";
import { Response, NextFunction } from "express";
import constants from "../constants";
import { formatResponse } from "../utilities/formatRes";
import { IUser } from "../types/common/user.types";

const { JWT_SECRET, ROLEENUM } = constants;

type Role = (typeof ROLEENUM)[number];

// Extend the IUser interface to include role
interface AuthenticatedUser extends Partial<IUser> {
  role?: Role;
  roles?: Role[];
}

//* Base authentication middleware - verifies token only
const authenticate = (
  req: any,
  res: Response,
  next: NextFunction
) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    formatResponse(res, 401, false, "Authentication required.");
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthenticatedUser;
    req.user = decoded;
    next();
  } catch (error) {
    formatResponse(
      res,
      403,
      false,
      "Invalid token.",
      error instanceof Error ? error.message : "Unknown error"
    );
  }
};

//* Helper: normalize roles from user (supports `role` string or `roles` array)
const getUserRoles = (user: AuthenticatedUser | undefined): Role[] => {
  if (!user) return [];
  if (Array.isArray(user.roles) && user.roles.length > 0) return user.roles;
  if (user.role) return [user.role];
  return [];
};

//* Check if the user has one of the allowed roles (SUPERADMIN always allowed)
const hasAccess = (userRoles: Role[], allowedRoles: Role[]): boolean => {
  if (userRoles.length === 0) return false;

  // SUPERADMIN has access to everything
  if (userRoles.includes("SUPERADMIN")) return true;

  // Otherwise, check if the user has any of the allowed roles
  return userRoles.some((role) => allowedRoles.includes(role));
};

//* Role-based access middleware factory
const authorize = (...allowedRoles: Role[]) => {
  return (req: any, res: Response, next: NextFunction) => {
    const user = req.user as AuthenticatedUser | undefined;

    if (!user) {
      formatResponse(res, 401, false, "Authentication required.");
      return;
    }

    const userRoles = getUserRoles(user);

    if (!hasAccess(userRoles, allowedRoles)) {
      formatResponse(
        res,
        403,
        false,
        "Access denied. Insufficient permissions."
      );
      return;
    }

    next();
  };
};

//* Convenience middleware presets
const isSuperAdmin = authorize("SUPERADMIN");
const isAdmin = authorize("ADMIN");
const isRetailer = authorize("RETAILER");
const isVendor = authorize("ADMIN", "MANUFACTURER", "WHOLESALER");


export {
  authenticate,
  authorize,
  isSuperAdmin,
  isAdmin,
  isRetailer,
  isVendor,
};