import sendEmail from "./send-email.js";
import { emailTemplate, primaryButton } from "./email-template.js";

interface SendPasswordResetEmailProps {
  user: {
    email: string;
    name: string;
  };
  url: string;
}

const sendPasswordResetEmail = ({ user, url }: SendPasswordResetEmailProps) => {
  return sendEmail({
    to: user.email,
    subject: "Reset your password",
    html: emailTemplate({
      title: "Reset your password",
      preheader: "You requested a password reset for your account.",
      body: `
        <p style="margin:0 0 14px;">Hello ${user.name},</p>
        <p style="margin:0 0 4px;">You requested to reset your password. Click the button below to choose a new one.</p>
        ${primaryButton(url, "Reset password")}
      `,
      footerNote: "This link expires in 24 hours. If you did not request a password reset, you can safely ignore this email — your password will not change.",
    }),
    text: `Hello ${user.name},\n\nYou requested to reset your password. Click this link to reset it: ${url}\n\nIf you didn't request this, please ignore this email.\n\nThis link will expire in 24 hours.`,
  });
};

export default sendPasswordResetEmail;