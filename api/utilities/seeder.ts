import Logger from "../../utils/logUtils";
import constants from "../constants";
import { User } from "../model/common/user.model";
import bcrypt from "bcrypt";
//* Create SUPERADMIN
const adminSeeder = async () => {
  try {
    const email = constants.SUPERADMIN.email;
    const password = constants.SUPERADMIN.password;
    if (email === "" || password === "") {
      Logger.error(
        "Please set SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASS in .env file"
      );
      return;
    }
    Logger.info(email,"email");
    const existingAdmin = await User.findOne({
      role: "SUPERADMIN",
    });
    if (existingAdmin) {
      Logger.info("Default admin user already exists.");
      return;
    }
    //* Create hashed password
    const hashedPassword = await bcrypt.hash(password, 10);
    //* Create the admin user
    const adminUser = new User({
      role: constants.USERROLE.SUPERADMIN,
      isSuperAdmin: true,
      commonInfo: {
        personalInfo: {
          fullName: "SUPERADMIN",
          dob: "2025-05-17",
          gender: 1, // 1 for male 0 for female
          nationality:"Nepali",
          language:"Nepali"
        },
      },
      password: hashedPassword,
      email: email,
    });

    await adminUser.save();
    Logger.info("Default admin user created successfully.");
  } catch (error: any) {
    Logger.error("Error seeding admin user:", error);
  }
};
export { adminSeeder };
