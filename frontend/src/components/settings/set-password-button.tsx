"use client";

import { AUTH_ROUTES } from "@/routes/common/route-paths";
import { authClient } from "@/lib/auth/auth-client";
import { toFrontendUrl } from "@/lib/auth/auth-urls";
import { ActionButton } from "@/components/general/action-button";

const SetPasswordButton = ({ email }: { email: string }) => {
  return (
    <ActionButton
      variant="outline"
      className="w-full"
      action={async () => {
        const result = await authClient.requestPasswordReset({
          email,
          redirectTo: toFrontendUrl(AUTH_ROUTES.SET_PASSWORD),
        });

        if (result.error) {
          return {
            error: true,
            message: result.error.message || "Failed to send password setup email",
          };
        }

        const status =
          "data" in result &&
          result.data &&
          typeof result.data === "object" &&
          "status" in result.data
            ? Boolean(result.data.status)
            : true;

        const message =
          "data" in result &&
          result.data &&
          typeof result.data === "object" &&
          "message" in result.data &&
          typeof result.data.message === "string"
            ? result.data.message
            : status
              ? "Password setup email sent"
              : "Could not send password setup email";

        return { error: !status, message };
      }}
    >
      Send password setup email
    </ActionButton>
  );
};

export default SetPasswordButton;
