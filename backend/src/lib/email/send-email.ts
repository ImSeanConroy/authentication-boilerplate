import { Resend } from "resend";
import { config } from "../../common/config/app.config.js";

import { AppError } from "../../utils/app-error.js";

import { ErrorCodeEnum } from "../../common/enums/error-code.enum.js";
import { HTTPSTATUS } from "../../common/config/http.config.js";

interface SendEmailProps {
  to: string;
  subject: string;
  html: string;
  text: string;
}

const resend = new Resend(config.RESEND_API_KEY);

const sendEmail = async ({ to, subject, html, text }: SendEmailProps) => {
  const from = config.RESEND_FROM_EMAIL;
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
    throw new AppError(
      "Failed to send email.",
      HTTPSTATUS.INTERNAL_SERVER_ERROR,
      ErrorCodeEnum.EMAIL_SEND_FAILED,
    );
  }
};

export default sendEmail;
