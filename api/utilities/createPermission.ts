import constants from "../constants";
import { Permission } from "../model/common/permission.model";

const createUserPermissions = async (
  userId: string,
  role: string,
): Promise<void> => {
  try {
    const { PERMISSION_COMBINATIONS, PERMISSIONMODULES, MODULE_SUBMODULE_MAP, PERMISSIONSUBMODULES } = constants;

    const getPermissionForRole = (role: string): number => {
      switch (role) {
        case constants.USERROLE.ADMIN:
          return PERMISSION_COMBINATIONS.FULL_ACCESS;
        default:
          return PERMISSION_COMBINATIONS.READ_ONLY;
      }
    };

    const rolePermission = getPermissionForRole(role);

    const modules = Object.entries(PERMISSIONMODULES).map(([moduleKey, moduleValue]) => {
      const subModules = (MODULE_SUBMODULE_MAP[moduleValue] || []).map((subModuleValue: number) => {
        const subModuleKey = Object.entries(PERMISSIONSUBMODULES).find(
          ([, val]) => val === subModuleValue
        )?.[0] || subModuleValue.toString(); 

        return {
          name: subModuleKey,
          permissionKey: subModuleValue,
          permissions: rolePermission,
        };
      });

      return {
        name: moduleKey,
        permissionKey: moduleValue,
        permissions: rolePermission,
        subModule: subModules,
      };
    });

    const permissionDoc = new Permission({
      module: modules,
      user: userId,
    });

    await permissionDoc.save();
  } catch (error) {
    console.error("Error creating permissions:", error);
    throw new Error("Failed to create user permissions");
  }
};


export { createUserPermissions };
