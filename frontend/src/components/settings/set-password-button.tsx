"use client";

import BetterAuthButton from "@/components/general/better-auth-button";
import { authClient } from "@/lib/auth/auth-client";
import { toFrontendUrl } from "@/lib/auth/auth-urls";

const SetPasswordButton = ({ email }: { email: string }) => {
  return (
    <BetterAuthButton
      variant="outline"
      className="w-full"
      successMessage="Password reset email sent"
      action={() => {
        return authClient.requestPasswordReset({
          email,
          redirectTo: toFrontendUrl("/auth/reset-password"),
        });
      }}
    >
      Send password setup email
    </BetterAuthButton>
  );
};

export default SetPasswordButton;
