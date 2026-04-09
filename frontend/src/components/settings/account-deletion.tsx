"use client";

import BetterAuthButton from "@/components/general/better-auth-button";
import { authClient } from "@/lib/auth/auth-client";
import { toFrontendUrl } from "@/lib/auth/auth-urls";
import { PROTECTED_ROUTES } from "@/routes/common/route-paths";

const AccountDeletion = () => {
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        We&apos;ll send a confirmation link before permanently deleting your account.
      </p>

      <BetterAuthButton
        requireAreYouSure
        areYouSureTitle="Delete your account?"
        areYouSureDescription="Your account and all associated data will be permanently deleted. This cannot be undone."
        variant="destructive"
        className="w-full"
        successMessage="Account deletion initiated. Please check your email to confirm."
        action={() => authClient.deleteUser({ callbackURL: toFrontendUrl(PROTECTED_ROUTES.DASHBOARD) })}
      >
        Delete account permanently
      </BetterAuthButton>
    </div>
  );
};

export default AccountDeletion;
