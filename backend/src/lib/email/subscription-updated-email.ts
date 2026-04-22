import sendEmail from "./send-email.js";
import { emailTemplate, infoBox } from "./email-template.js";

interface SendSubscriptionUpdatedEmailProps {
  user: {
    email: string;
    name: string;
  };
  oldPlan: string;
  newPlan: string;
}

const sendSubscriptionUpdatedEmail = ({
  user,
  oldPlan,
  newPlan,
}: SendSubscriptionUpdatedEmailProps) => {
  const oldPlanLabel = oldPlan.charAt(0).toUpperCase() + oldPlan.slice(1);
  const newPlanLabel = newPlan.charAt(0).toUpperCase() + newPlan.slice(1);

  return sendEmail({
    to: user.email,
    subject: `Your plan has been updated to ${newPlanLabel}`,
    html: emailTemplate({
      title: "Plan updated",
      preheader: `Your subscription has moved from ${oldPlanLabel} to ${newPlanLabel}.`,
      body: `
        <p style="margin:0 0 14px;">Hello ${user.name},</p>
        <p style="margin:0 0 4px;">Your subscription has been updated. Your new plan features are available immediately.</p>
        ${infoBox(`
          <span style="color:#8b8e9e;">Previous plan:</span> <strong style="color:#b0b3c4;">${oldPlanLabel}</strong>
          &nbsp;&nbsp;→&nbsp;&nbsp;
          <span style="color:#8b8e9e;">New plan:</span> <strong style="color:#b0b3c4;">${newPlanLabel}</strong>
        `)}
        <p style="margin:0;">If you have any questions about your updated plan, feel free to reach out to our support team.</p>
      `,
      footerNote: "Thank you for continuing to use our service. You can manage your subscription at any time from your account settings.",
    }),
    text: `Hello ${user.name},\n\nYour subscription has been updated from ${oldPlanLabel} to ${newPlanLabel}. Your new plan features are available immediately.\n\nIf you have any questions, feel free to reach out to our support team.`,
  });
};

export default sendSubscriptionUpdatedEmail;
