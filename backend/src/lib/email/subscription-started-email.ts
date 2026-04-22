import sendEmail from "./send-email.js";
import { emailTemplate, infoBox } from "./email-template.js";

interface SendSubscriptionStartedEmailProps {
  user: {
    email: string;
    name: string;
  };
  plan: string;
}

const sendSubscriptionStartedEmail = ({
  user,
  plan,
}: SendSubscriptionStartedEmailProps) => {
  const planLabel = plan.charAt(0).toUpperCase() + plan.slice(1);

  return sendEmail({
    to: user.email,
    subject: `Your ${planLabel} plan is now active`,
    html: emailTemplate({
      title: "Subscription activated",
      preheader: `Your ${planLabel} plan is live — enjoy full access to your features.`,
      body: `
        <p style="margin:0 0 14px;">Hello ${user.name},</p>
        <p style="margin:0 0 4px;">Your subscription is now active and ready to use.</p>
        ${infoBox(`Active plan: <strong style="color:#b0b3c4;">${planLabel}</strong>`)}
        <p style="margin:0;">You now have full access to all features included in your plan. If you have any questions, reach out to our support team anytime.</p>
      `,
      footerNote: "Thank you for subscribing. You can manage your subscription at any time from your account settings.",
    }),
    text: `Hello ${user.name},\n\nYour ${planLabel} subscription is now active. You have full access to all features included in your plan.\n\nIf you have any questions, feel free to reach out to our support team.\n\nThank you for subscribing.`,
  });
};

export default sendSubscriptionStartedEmail;
