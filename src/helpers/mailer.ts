import nodemailer from "nodemailer";
import crypto from "crypto";
import User from "@/models/userModel";

const EMAIL_WINDOW_MS = 60 * 60 * 1000; // 1 hour

const ensureEnv = (value: string | undefined, name: string) => {
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

const createResetToken = () => {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const hashedToken = crypto
    .createHash("sha256")
    .update(rawToken)
    .digest("hex");
  return { rawToken, hashedToken };
};

export const sendEmail = async ({
  email,
  emailType,
  userId,
}: {
  email: string;
  emailType: "VERIFY" | "RESET";
  userId: string;
}) => {
  try {
    const { rawToken, hashedToken } = createResetToken();
    const expiry = Date.now() + EMAIL_WINDOW_MS;

    if (emailType === "VERIFY") {
      await User.findByIdAndUpdate(userId, {
        verifyToken: hashedToken,
        verifyTokenExpiry: expiry,
      });
    } else if (emailType === "RESET") {
      await User.findByIdAndUpdate(userId, {
        forgotPasswordToken: hashedToken,
        forgotPasswordTokenExpiry: expiry,
      });
    }

    const transport = nodemailer.createTransport({
      host: process.env.MAILTRAP_HOST || "sandbox.smtp.mailtrap.io",
      port: Number(process.env.MAILTRAP_PORT) || 2525,
      auth: {
        user: ensureEnv(process.env.MAILTRAP_USER, "MAILTRAP_USER"),
        pass: ensureEnv(process.env.MAILTRAP_PASS, "MAILTRAP_PASS"),
      },
    });

    const actionPath =
      emailType === "VERIFY" ? "verifyemail" : "reset-password";
    const actionCopy =
      emailType === "VERIFY" ? "verify your email" : "reset your password";
    const redirectUrl = `${ensureEnv(process.env.DOMAIN, "DOMAIN")}/${actionPath}?token=${rawToken}`;

    const mailOptions = {
      from: process.env.MAIL_FROM || "no-reply@auth.starter",
      to: email,
      subject:
        emailType === "VERIFY" ? "Verify your email" : "Reset your password",
      html: `<p style="font-size:16px;">Click <a href="${redirectUrl}">here</a> to ${actionCopy}.</p>
        <p>If the button does not work, copy and paste this link into your browser:</p>
        <p style="word-break:break-all;">${redirectUrl}</p>
        <p>This link will expire in 1 hour.</p>`,
    };

    const mailResponse = await transport.sendMail(mailOptions);
    return mailResponse;
  } catch (error: any) {
    throw new Error(error.message);
  }
};
