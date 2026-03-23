"use client";

import { useEffect, useState } from "react";
import type { Account } from "better-auth";
import { authClient } from "@/lib/auth/auth-client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import ChangePasswordForm from "@/components/settings/change-password-form";
import SetPasswordButton from "@/components/settings/set-password-button";

interface SecuritySettingsTabProps {
  email: string;
}

const SecuritySettingsTab = ({ email }: SecuritySettingsTabProps) => {
  const [isLoadingAccounts, setIsLoadingAccounts] = useState(true);
  const [hasPasswordAccount, setHasPasswordAccount] = useState(false);

  useEffect(() => {
    let mounted = true;

    const loadAccounts = async () => {
      const result = await authClient.listAccounts();

      if (!mounted) {
        return;
      }

      const accounts: Account[] =
        "data" in result && Array.isArray(result.data) ? result.data : [];

      setHasPasswordAccount(
        accounts.some((account) => account.providerId === "credential")
      );
      setIsLoadingAccounts(false);
    };

    void loadAccounts();

    return () => {
      mounted = false;
    };
  }, []);

  if (isLoadingAccounts) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-sm text-muted-foreground">
          Loading security settings...
        </CardContent>
      </Card>
    );
  }

  return hasPasswordAccount ? (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Change password</CardTitle>
        <CardDescription>
          Update your password for improved account security.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChangePasswordForm />
      </CardContent>
    </Card>
  ) : (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Set password</CardTitle>
        <CardDescription>
          We will send a password setup email to your inbox.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <SetPasswordButton email={email} />
      </CardContent>
    </Card>
  );
};

export default SecuritySettingsTab;
