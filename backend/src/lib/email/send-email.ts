import { Resend } from "resend";
import { config } from "../../common/config/app.config.js";

interface SendEmailProps {
  to: string;
  subject: string;
  html: string;
  text: string;
}

const resend = new Resend(config.RESEND_API_KEY);

const sendEmail = async ({ to, subject, html, text }: SendEmailProps) => {
  const from = config.RESEND_FROM_EMAIL;
  // console.log("[email]", { from, to, subject, html, text });
  try {
    const response = await resend.emails.send({
      from,
      to,
      subject,
      html,
      text,
    });
    return response;
  } catch (error) {
    console.error("[email error]", error);
    throw error;
  }
};

export default sendEmail;
