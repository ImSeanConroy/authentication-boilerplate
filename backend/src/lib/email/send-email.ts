interface SendEmailProps {
  to: string;
  subject: string;
  html: string;
  text: string;
}

const sendEmail = ({ to, subject, html, text }: SendEmailProps) => {
  // Development-friendly sender. Replace with real provider integration in production.
  console.log("[email]", { to, subject, html, text });
};

export default sendEmail;