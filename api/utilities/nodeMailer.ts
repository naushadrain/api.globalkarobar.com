import nodemailer from "nodemailer";

// Use environment variables
const email = process.env.EMAIL_USER || "";
const password = process.env.EMAIL_PASSWORD || "";

// Define transporter with Gmail service
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: email,
    pass: password,
  },
});

// -------------------- Types --------------------

interface UserData {
  email: string;
  fullName: string;
  password: string;
  organizationName: string;
}

interface DriverData {
  name: string;
  email: string;
}

// -------------------- Templates --------------------

const getAcceptedTemplate = (name: string): string => `
  <p>Dear ${name},</p>
  <p>Congratulations! Your driver registration has been approved. You can now log in and begin accepting rides.</p>
  <p>Thank you for joining us.</p>
  <p>Best regards,<br />The Support Team</p>
`;

const getRejectedTemplate = (name: string, reason: string): string => `
  <p>Dear ${name},</p>
  <p>Thank you for your interest in becoming a driver. Unfortunately, your application has been declined.</p>
  <p><strong>Reason:</strong> ${reason}</p>
  <p>If you have any questions or wish to reapply, please contact support.</p>
  <p>Best regards,<br />The Support Team</p>
`;

// -------------------- Email Functions --------------------

export const sendUserCreationEmail = async (userData: UserData): Promise<void> => {
  const mailOptions = {
    from: email,
    to: userData.email,
    subject: "Welcome! Your Account Credentials",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #ddd; border-radius: 10px; padding: 20px; background-color: #f9f9f9;">
        <div style="text-align: center; padding-bottom: 10px; border-bottom: 1px solid #ddd;">
          <h2 style="color: #333;">Welcome to ${userData.organizationName}</h2>
        </div>
        <div style="padding: 20px; background-color: #fff; border-radius: 10px; margin-top: 20px;">
          <p style="font-size: 16px; color: #555;">Dear ${userData.fullName},</p>
          <p style="font-size: 16px; color: #555;">Your account has been created. Here are your credentials:</p>
          <div style="background-color: #f3f3f3; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <p style="font-size: 16px;"><strong>Username:</strong> ${userData.email}</p>
            <p style="font-size: 16px;"><strong>Password:</strong> ${userData.password}</p>
          </div>
          <p style="font-size: 16px;">Please change your password upon first login.</p>
          <div style="text-align: center; margin-top: 20px;">
            <a href="https://kalika.ctevtnepal.com/" style="padding: 10px 20px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px;">Login Now</a>
          </div>
        </div>
        <div style="text-align: center; margin-top: 20px; font-size: 14px; color: #777;">
          <p>&copy; ${new Date().getFullYear()} ${userData.organizationName}</p>
        </div>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error("Error sending user creation email:", error);
    throw error;
  }
};

export const sendVerificationEmailVerification = async (
  recipientEmail: string,
  verificationToken: string
): Promise<void> => {
  const mailOptions = {
    from: email,
    to: recipientEmail,
    subject: "Email Verification Code",
    text: `Your verification code is: ${verificationToken}. It will expire in 24 hours.`,
    html: `<p>Your verification code is: <strong>${verificationToken}</strong>. It will expire in 24 hours.</p>`,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log("Verification email sent successfully");
  } catch (error) {
    console.error("Error sending verification email:", error);
    throw error;
  }
};

export const sendDriverRegistrationEmail = async (
  driver: DriverData,
  status: "accepted" | "rejected",
  rejectionReason?: string
): Promise<boolean> => {
  const subject =
    status === "accepted"
      ? "Congratulations! Your Driver Registration is Approved"
      : "Update on Your Driver Registration Application";

  const htmlContent =
    status === "accepted"
      ? getAcceptedTemplate(driver.name)
      : getRejectedTemplate(driver.name, rejectionReason || "Your application did not meet our current requirements.");

  const textContent =
    status === "accepted"
      ? `Dear ${driver.name},\n\nCongratulations! Your driver registration has been approved.\n\nBest regards,\nThe Support Team`
      : `Dear ${driver.name},\n\nThank you for applying. Unfortunately, your application was declined.\nReason: ${
          rejectionReason || "Your application did not meet our current requirements."
        }\n\nBest regards,\nThe Support Team`;

  const mailOptions = {
    from: email,
    to: driver.email,
    subject,
    text: textContent,
    html: htmlContent,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Driver registration ${status} email sent to ${driver.email}`);
    return true;
  } catch (error) {
    console.error(`Error sending driver registration email:`, error);
    throw error;
  }
};

export const sendVerificationEmail = async (
  email: string,
  verificationToken: string
): Promise<void> => {
  const currentYear = new Date().getFullYear()

  const APP_NAME = "Global Karobar"
  const SUPPORT_EMAIL = "noreply.globalkarobar@gmail.com"
  const ADDRESS = "123 Mahadevsthan, Kathmandu, Nepal"
  const TOKEN_EXPIRY_HOURS = 24

  const mailOptions = {
    from: `"${APP_NAME}" <${SUPPORT_EMAIL}>`,
    to: email,
    subject: `Password Reset Verification Code - ${APP_NAME}`,
    text: `Your verification code for password reset is: ${verificationToken}. This code will expire in ${TOKEN_EXPIRY_HOURS} hours.`,
    html: `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Password Reset - ${APP_NAME}</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      background-color: #f9f9f9;
      margin: 0;
      padding: 0;
      color: #333;
    }
    .email-container {
      max-width: 600px;
      margin: 0 auto;
      background: #ffffff;
      border-radius: 8px;
      overflow: hidden;
    }
    .email-header {
      background: #1a365d;
      color: #ffffff;
      padding: 25px;
      text-align: center;
      font-size: 24px;
      font-weight: bold;
    }
    .email-body {
      padding: 30px;
    }
    .code-box {
      text-align: center;
      background: #f1f5f9;
      padding: 20px;
      border-radius: 6px;
      margin: 20px 0;
    }
    .code {
      font-size: 32px;
      font-weight: bold;
      letter-spacing: 5px;
      color: #1a365d;
    }
    .email-footer {
      background: #f8f9fa;
      text-align: center;
      padding: 15px;
      font-size: 12px;
      color: #6c757d;
    }
  </style>
</head>
<body>
  <div class="email-container">
    <div class="email-header">${APP_NAME}</div>

    <div class="email-body">
      <p>Hello,</p>

      <p>
        We received a request to reset your password. Please use the verification
        code below to continue:
      </p>

      <div class="code-box">
        <div class="code">${verificationToken}</div>
        <p>This code expires in ${TOKEN_EXPIRY_HOURS} hours.</p>
      </div>

      <p>
        If you did not request a password reset, please ignore this email.
      </p>

      <p style="font-style: italic;">
        This is an automated email. Please do not reply.
      </p>
    </div>

    <div class="email-footer">
      <p>&copy; ${currentYear} ${APP_NAME}. All rights reserved.</p>
      <p>${ADDRESS}</p>
    </div>
  </div>
</body>
</html>
    `,
  }

  try {
    await transporter.sendMail(mailOptions)
    console.log(`Verification email sent to ${email}`)
  } catch (error) {
    console.error("Failed to send verification email:", error)
    throw new Error("Unable to send verification email. Please try again later.")
  }
}
