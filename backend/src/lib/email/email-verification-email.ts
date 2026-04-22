import sendEmail from "./send-email.js";
import { emailTemplate, primaryButton } from "./email-template.js";

interface SendEmailVerificationEmailProps {
  user: {
    email: string;
    name: string;
  };
  url: string;
}

const sendEmailVerificationEmail = ({ user, url }: SendEmailVerificationEmailProps) => {
  return sendEmail({
    to: user.email,
    subject: "Verify your email address",
    html: emailTemplate({
      title: "Verify your email",
      preheader: "Confirm your email address to finish setting up your account.",
      body: `
        <p style="margin:0 0 14px;">Hello ${user.name},</p>
        <p style="margin:0 0 4px;">Please verify your email address to finish setting up your account. Click the button below to confirm.</p>
        ${primaryButton(url, "Verify email address")}
      `,
      footerNote: "This link expires in 24 hours. If you did not create an account, you can safely ignore this email.",
    }),
    text: `Hello ${user.name},\n\nPlease verify your email address by clicking this link: ${url}\n\nIf you didn't create an account, please ignore this email.\n\nThis link will expire in 24 hours.`,
  });
};

export default sendEmailVerificationEmail;