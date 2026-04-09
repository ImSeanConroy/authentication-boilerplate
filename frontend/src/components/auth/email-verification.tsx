"use client";

import { useEffect, useRef, useState } from "react";
import BetterAuthButton from "@/components/general/better-auth-button";
import { authClient } from "@/lib/auth/auth-client";
import { toFrontendUrl } from "@/lib/auth/auth-urls";
import { PROTECTED_ROUTES } from "@/routes/common/route-paths";

const EmailVerification = ({ email }: { email: string }) => {
  const [timeToNextResend, setTimeToNextResend] = useState(30);
  const interval = useRef<ReturnType<typeof setInterval> | null>(null);

  const startCountdownInterval = () => {
    if (interval.current) {
      clearInterval(interval.current);
    }

    interval.current = setInterval(() => {
      setTimeToNextResend((time) => {
        const next = time - 1;

        if (next <= 0) {
          if (interval.current) {
            clearInterval(interval.current);
            interval.current = null;
          }
          return 0;
        }

        return next;
      });
    }, 1000);
  };

  const startResendCooldown = (seconds = 30) => {
    setTimeToNextResend(seconds);
    startCountdownInterval();
  };

  useEffect(() => {
    startCountdownInterval();

    return () => {
      if (interval.current) {
        clearInterval(interval.current);
      }
    };
  }, []);

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        We sent you a verification link. Check your inbox and click the link to verify your account.
      </p>

      <BetterAuthButton
        variant="outline"
        className="w-full"
        successMessage="Verification email sent"
        disabled={timeToNextResend > 0}
        action={() => {
          startResendCooldown();
          return authClient.sendVerificationEmail({
            email,
            callbackURL: toFrontendUrl(PROTECTED_ROUTES.DASHBOARD),
          });
        }}
      >
        {timeToNextResend > 0
          ? `Resend email (${timeToNextResend})`
          : "Resend verification email"}
      </BetterAuthButton>
    </div>
  );
};

export default EmailVerification;
