import sendEmail from "./send-email.js";
import { emailTemplate, primaryButton } from "./email-template.js";

interface SendSetPasswordEmailProps {
  user: {
    email: string;
    name: string;
  };
  url: string;
}

const sendSetPasswordEmail = ({ user, url }: SendSetPasswordEmailProps) => {
  return sendEmail({
    to: user.email,
    subject: "Set a password for your account",
    html: emailTemplate({
      title: "Set your password",
      preheader: "Create a password to secure your account.",
      body: `
        <p style="margin:0 0 14px;">Hello ${user.name},</p>
        <p style="margin:0 0 4px;">You requested to set a password for your account. Click the button below to create one.</p>
        ${primaryButton(url, "Set password")}
      `,
      footerNote: "This link expires in 24 hours. If you did not request this, you can safely ignore this email — your account remains unchanged.",
    }),
    text: `Hello ${user.name},\n\nYou requested to set a password for your account. Click this link to create one: ${url}\n\nIf you didn't request this, you can safely ignore this email.\n\nThis link will expire in 24 hours.`,
  });
};

export default sendSetPasswordEmail;
