import sendEmail from "./send-email.js";
import { emailTemplate, destructiveButton } from "./email-template.js";

interface DeleteAccountVerificationData {
  user: {
    name: string;
    email: string;
  };
  url: string;
}

const sendDeleteAccountVerificationEmail = ({
  user,
  url,
}: DeleteAccountVerificationData) => {
  return sendEmail({
    to: user.email,
    subject: "Confirm account deletion",
    html: emailTemplate({
      title: "Confirm account deletion",
      preheader: "You requested to permanently delete your account.",
      body: `
        <p style="margin:0 0 14px;">Hello ${user.name},</p>
        <p style="margin:0 0 16px;">We received a request to permanently delete your account. This action <strong style="color:#e8eaf2;">cannot be undone</strong> — all your data will be removed.</p>
        <p style="margin:0 0 4px;">If you're sure, click the button below to confirm.</p>
        ${destructiveButton(url, "Delete my account")}
      `,
      footerNote: "This link expires in 24 hours. If you did not request this, ignore this email — your account will remain active.",
    }),
    text: `Hello ${user.name},\n\nWe received a request to permanently delete your account. This action cannot be undone.\n\nTo confirm, click this link: ${url}\n\nIf this wasn't you, ignore this email and your account will remain active.\n\nThis link will expire in 24 hours.`,
  });
};

export default sendDeleteAccountVerificationEmail;