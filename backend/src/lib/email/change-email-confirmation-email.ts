import sendEmail from "./send-email.js";

interface SendChangeEmailConfirmationEmailProps {
  user: {
    email: string;
    name: string;
  };
  newEmail: string;
  url: string;
}

const sendChangeEmailConfirmationEmail = ({
  user,
  newEmail,
  url,
}: SendChangeEmailConfirmationEmailProps) => {
  return sendEmail({
    to: user.email,
    subject: "Confirm your email change",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Confirm Email Change</h2>
        <p>Hello ${user.name},</p>
        <p>We received a request to change your account email to <strong>${newEmail}</strong>.</p>
        <p>If you made this request, click the button below to continue:</p>
        <a href="${url}" style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; display: inline-block; margin: 16px 0;">Confirm Email Change</a>
        <p>If you did not request this change, you can ignore this email.</p>
        <p>This link will expire in 24 hours.</p>
      </div>
    `,
    text: `Hello ${user.name},\n\nWe received a request to change your account email to ${newEmail}.\n\nIf you made this request, click this link to continue: ${url}\n\nIf you did not request this change, you can ignore this email.\n\nThis link will expire in 24 hours.`,
  });
};

export default sendChangeEmailConfirmationEmail;
