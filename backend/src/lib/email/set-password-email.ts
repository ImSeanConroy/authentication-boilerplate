import sendEmail from "./send-email.js";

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
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Set Your Password</h2>
        <p>Hello ${user.name},</p>
        <p>You requested to set a password for your account. Click the button below to create one:</p>
        <a href="${url}" style="background-color: #007bff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block; margin: 16px 0;">Set Password</a>
        <p>If you didn't request this, you can safely ignore this email — your account will remain unchanged.</p>
        <p>This link will expire in 24 hours.</p>
      </div>
    `,
    text: `Hello ${user.name},\n\nYou requested to set a password for your account. Click this link to create one: ${url} \n\nIf you didn't request this, you can safely ignore this email.\n\nThis link will expire in 24 hours.`,
  });
};

export default sendSetPasswordEmail;
