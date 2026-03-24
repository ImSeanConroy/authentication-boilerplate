import sendEmail from "./send-email.js";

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
    subject: "Delete your account",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Confirm Account Deletion</h2>
        <p>Hello ${user.name},</p>
        <p>Please confirm account deletion by clicking the button below:</p>
        <a href="${url}" style="background-color: #28a745; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block; margin: 16px 0;">Confirm Deletion</a>
        <p>If this wasn't you, ignore this email.</p>
        <p>This link will expire in 24 hours.</p>
      </div>
    `,
    text: `Hello ${user.name},\n\nPlease confirm account deletion by clicking this link: ${url} \n\nIf this wasn't you, ignore this email.\n\nThis link will expire in 24 hours.`,
  });
};

export default sendDeleteAccountVerificationEmail;