"use client";

import { Link, useSearchParams } from "react-router-dom";
import { authClient } from "@/lib/auth/auth-client";
import { AUTH_ROUTES } from "@/routes/common/route-paths";
import { Button } from "@/components/ui/button";
import CardWrapper from "@/components/auth/card-wrapper";
import EmailVerification from "@/components/auth/email-verification";

const EmailVerificationPage = () => {
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const [searchParams] = useSearchParams();
  const email = searchParams.get("email") ?? user?.email ?? "";

  if (email.length === 0) {
    return (
      <div className="flex min-h-svh w-full items-center justify-center bg-primary/5 p-3 sm:p-4 md:p-6">
        <CardWrapper
          headerTitle="Email required"
          headerLabel="Please login or register first to verify your email."
          // imgUrl="/example.png"
        >
          <Button className="w-full" asChild>
            <Link to={AUTH_ROUTES.LOGIN}>Go to login</Link>
          </Button>
        </CardWrapper>
      </div>
    );
  }

  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-accent p-3 sm:p-4 md:p-6">
      <CardWrapper
        headerTitle="Verify your email"
        headerLabel="Use the link sent to your inbox."
      >
        <EmailVerification email={email} />
      </CardWrapper>
    </div>
  );
};

export default EmailVerificationPage;
