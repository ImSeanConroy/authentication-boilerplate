import sendEmail from "./send-email.js";
import { emailTemplate, infoBox } from "./email-template.js";

interface SendSubscriptionCancelledEmailProps {
  user: {
    email: string;
    name: string;
  };
  plan: string;
  periodEnd: Date;
}

const sendSubscriptionCancelledEmail = ({
  user,
  plan,
  periodEnd,
}: SendSubscriptionCancelledEmailProps) => {
  const planLabel = plan.charAt(0).toUpperCase() + plan.slice(1);
  const endDate = periodEnd.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return sendEmail({
    to: user.email,
    subject: `Your ${planLabel} subscription has been cancelled`,
    html: emailTemplate({
      title: "Subscription cancelled",
      preheader: `Your ${planLabel} plan has been cancelled. Access continues until ${endDate}.`,
      body: `
        <p style="margin:0 0 14px;">Hello ${user.name},</p>
        <p style="margin:0 0 4px;">Your subscription has been cancelled. You'll retain access to your plan features until your billing period ends.</p>
        ${infoBox(`Access until: <strong style="color:#b0b3c4;">${endDate}</strong>`)}
        <p style="margin:0;">After that date your account will revert to the free plan. You can resubscribe at any time from your account settings.</p>
      `,
      footerNote: "We're sorry to see you go. If you changed your mind, you can reactivate your subscription before your access expires.",
    }),
    text: `Hello ${user.name},\n\nYour ${planLabel} subscription has been cancelled. You will continue to have access until ${endDate}, after which your account will revert to the free plan.\n\nYou can resubscribe at any time from your account settings.`,
  });
};

export default sendSubscriptionCancelledEmail;
