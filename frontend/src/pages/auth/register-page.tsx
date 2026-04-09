"use client";

import RegisterForm from "../../components/auth/register-form";
import SocialAuthButtons from "../../components/auth/social-auth-buttons";
import { useNavigate } from "react-router-dom";
import CardWrapper from "@/components/auth/card-wrapper";
import { AUTH_ROUTES } from "@/routes/common/route-paths";

const RegisterPage = () => {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-primary/5 p-3 sm:p-4 md:p-6">
      <CardWrapper
        headerTitle="Create your account"
        headerLabel="Set up your account with a few quick details."
        backButtonLabel="Already have an account?"
        backButtonLinkLabel="Log in"
        backButtonHref={AUTH_ROUTES.LOGIN}
        // imgUrl="/example.png"
      >
        <div className="flex flex-col gap-3">
          <SocialAuthButtons />
          <div className="relative py-0.5">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-card px-2 text-muted-foreground">
                Or continue with
              </span>
            </div>
          </div>
        </div>
        <RegisterForm
          onNeedsEmailVerification={(email) => {
            navigate(`${AUTH_ROUTES.REQUEST_EMAIL}?email=${encodeURIComponent(email)}`);
          }}
        />
      </CardWrapper>
    </div>
  );
};

export default RegisterPage;
