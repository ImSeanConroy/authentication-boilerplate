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
      <div style="margin: 0; padding: 24px 12px; background-color: #f8fafc; font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #111827;">
        <div style="max-width: 560px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
          <div style="padding: 20px 24px; border-bottom: 1px solid #f3f4f6;">
            <p style="margin: 0; font-size: 12px; color: #6b7280; letter-spacing: 0.08em; text-transform: uppercase;">Authentication</p>
            <h2 style="margin: 8px 0 0; font-size: 22px; line-height: 1.3; color: #111827;">Confirm your email change</h2>
          </div>
          <div style="padding: 20px 24px; font-size: 15px; line-height: 1.6; color: #374151;">
            <p style="margin: 0 0 12px;">Hello ${user.name},</p>
            <p style="margin: 0 0 16px;">We received a request to change your account email to <strong>${newEmail}</strong>.</p>
            <a href="${url}" style="display: inline-block; margin: 0 0 16px; padding: 10px 18px; background-color: #111827; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600;">Confirm email change</a>
            <p style="margin: 0 0 8px;">If you did not request this change, you can ignore this email.</p>
            <p style="margin: 0; color: #6b7280; font-size: 13px;">This link expires in 24 hours.</p>
          </div>
        </div>
      </div>
    `,
    text: `Hello ${user.name},\n\nWe received a request to change your account email to ${newEmail}.\n\nIf you made this request, click this link to continue: ${url}\n\nIf you did not request this change, you can ignore this email.\n\nThis link will expire in 24 hours.`,
  });
};

export default sendChangeEmailConfirmationEmail;
