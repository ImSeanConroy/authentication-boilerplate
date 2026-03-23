"use client";

import BetterAuthButton from "@/components/general/better-auth-button";
import { authClient } from "@/lib/auth/auth-client";
import { toFrontendUrl } from "@/lib/auth/auth-urls";

const AccountDeletion = () => {
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        We&apos;ll send a confirmation link before permanently deleting your account.
      </p>

      <BetterAuthButton
        requireAreYouSure
        variant="destructive"
        className="w-full"
        successMessage="Account deletion initiated. Please check your email to confirm."
        action={() => authClient.deleteUser({ callbackURL: toFrontendUrl("/") })}
      >
        Delete account permanently
      </BetterAuthButton>
    </div>
  );
};

export default AccountDeletion;
