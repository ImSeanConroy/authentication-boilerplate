import { Resend } from "resend";
import { config } from "../../common/config/app.config.js";

import { AppError } from "../../utils/app-error.js";

import { ErrorCodeEnum } from "../../common/enums/error-code.enum.js";
import { HTTPSTATUS } from "../../common/config/http.config.js";
import { logger } from "../../common/config/logger.config.js";

interface SendEmailProps {
  to: string;
  subject: string;
  html: string;
  text: string;
}

const resend = new Resend(config.RESEND_API_KEY);

const emailError = () =>
  new AppError(
    "Failed to send email.",
    HTTPSTATUS.INTERNAL_SERVER_ERROR,
    ErrorCodeEnum.EMAIL_SEND_FAILED,
  );

const sendEmail = async ({ to, subject, html, text }: SendEmailProps) => {
  const from = config.RESEND_FROM_EMAIL;
  let response: Awaited<ReturnType<typeof resend.emails.send>>;
  try {
    response = await resend.emails.send({ from, to, subject, html, text });
  } catch (error) {
    logger.error("Failed to send email", { context: "Email", to, subject, error });
    throw emailError();
  }

  if (response.error) {
    logger.error(`Failed to send email: ${response.error.message}`, {
      context: "Email",
      to,
      subject,
      error: response.error,
    });
    throw emailError();
  }

  return response;
};

export default sendEmail;
