"use client";

import CardWrapper from "@/components/auth/card-wrapper";
import ForgotPasswordForm from "@/components/auth/forgot-password-form";
import { AUTH_ROUTES } from "@/routes/common/route-paths";

const ForgotPasswordPage = () => {
  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-primary/5 p-3 sm:p-4 md:p-6">
      <CardWrapper
        headerTitle="Forgot your password?"
        headerLabel="Enter your email and we will send you a reset link."
        backButtonLabel="Remembered your password?"
        backButtonLinkLabel="Back to login"
        backButtonHref={AUTH_ROUTES.LOGIN}
        // imgUrl="/example.png"
      >
        <ForgotPasswordForm />
      </CardWrapper>
    </div>
  );
};

export default ForgotPasswordPage;
