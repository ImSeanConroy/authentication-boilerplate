import sendEmail from "./send-email.js";
import { emailTemplate, primaryButton, infoBox } from "./email-template.js";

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
    html: emailTemplate({
      title: "Confirm your email change",
      preheader: `Confirm the change of your account email to ${newEmail}.`,
      body: `
        <p style="margin:0 0 14px;">Hello ${user.name},</p>
        <p style="margin:0 0 4px;">We received a request to update the email address associated with your account.</p>
        ${infoBox(`New email address: <strong style="color:#b0b3c4;">${newEmail}</strong>`)}
        <p style="margin:0 0 4px;">Click the button below to confirm this change.</p>
        ${primaryButton(url, "Confirm email change")}
      `,
      footerNote: "This link expires in 24 hours. If you did not request this change, you can ignore this email — your current email address will remain unchanged.",
    }),
    text: `Hello ${user.name},\n\nWe received a request to change your account email to ${newEmail}.\n\nIf you made this request, click this link to continue: ${url}\n\nIf you did not request this change, you can ignore this email.\n\nThis link will expire in 24 hours.`,
  });
};

export default sendChangeEmailConfirmationEmail;
