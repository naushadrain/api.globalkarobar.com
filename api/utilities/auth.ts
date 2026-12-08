import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import constants from "../constants";

/**
 * Hash a password using bcrypt
 * @param password - Plain text password to hash
 * @param rounds - Number of salt rounds (default: 10)
 * @returns Promise<string> - Hashed password
 */

const hashPassword = async (
  password: string,
  rounds: number = 10
): Promise<string> => {
  try {
    // Generate a salt
    const salt = await bcrypt.genSalt(rounds);
    const hashedPassword = await bcrypt.hash(password, salt);

    return hashedPassword;
  } catch (error) {
    throw new Error("Error hashing password");
  }
};

const generateVerificationCode = (length = 6): string => {
    let verificationCode = "";
    for (let i = 0; i < length; i++) {
        verificationCode += Math.floor(Math.random() * 10); // Random number between 0 and 9
    }
    return verificationCode;
};

const generateToken = (user: any) => {
    return jwt.sign(
        {
            id: user._id,
            role: user.role,
            name: user?.commonInfo?.personalInfo?.fullName,
            email: user.email,
        },
        constants.JWT_SECRET,
        {
            expiresIn: "30d",
        }
    );
};


export {
  hashPassword,
  generateVerificationCode,
  generateToken
}