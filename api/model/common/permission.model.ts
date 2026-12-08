import mongoose, {model, Schema } from "mongoose";
import constants from "../../constants";
import { IPermission, IRole } from "../../types/common/permission.types";

const { PERMISSION_LEVELS } = constants;

const roleSchema = new Schema<IRole>({
  role: { type: String, required: false  },
  details: { type: String, required: false  },
  isActive: { type: Boolean, required: false, default: true  },
  
  createdBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
  updatedBy: { type: Schema.Types.ObjectId, ref: constants.DB.USER },
},
{
  timestamps: true,
}
);


const SubmoduleSchema = new Schema(
  {
    name: {
      type: String,
      required: false, 
      default: "Default Sub-Module",
    },
    permissionKey: {
      type: Number,
      required: true,
    },
    permissions: {
      type: Number,
      required: true,
      validate: {
        validator: (value: number) => value >= 0 && value <= 15, 
        message: "Invalid permission value",
      },
      default: PERMISSION_LEVELS.NONE,
    },
  },
  { id: false }
);

const ModuleSchema = new Schema(
  {
    name: {
      type: String,
      required: false, 
      default: "Default Module",
    },
    permissionKey: {
      type: Number,
      enum: Object.values(constants.PERMISSIONMODULES),
      required: true,
    },
    permissions: {
      type: Number,
      required: true,
      validate: {
        validator: (value: number) => value >= 0 && value <= 15,
        message: "Invalid permission value",
      },
      default: PERMISSION_LEVELS.NONE,
    },
    subModule: [SubmoduleSchema],
  },
  { id: false }
);

const PermissionSchema = new Schema({
  module: [ModuleSchema],
  user: {
    type: Schema.Types.ObjectId,
    ref: constants.DB.USER,
    required: true,
  },
});

const RoleModel  = model<IRole>(constants.DB.ROLE, roleSchema);
const Permission  = mongoose.model<IPermission>(
  constants.DB.PERMISSION,
  PermissionSchema
);

export {
  RoleModel,
  Permission
}