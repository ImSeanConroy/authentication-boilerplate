"use client";

import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CardWrapper from "@/components/auth/card-wrapper";
import TotpForm from "@/components/auth/totp-form";
import BackupCodeTab from "@/components/auth/backup-code-tab";
import { authClient } from "@/lib/auth/auth-client";
import { PROTECTED_ROUTES } from "@/routes/common/route-paths";

const TwoFactorPage = () => {
  const navigate = useNavigate();
  const { data: session, isPending: loading } = authClient.useSession();

  useEffect(() => {
    if (!loading && session != null) {
      navigate(PROTECTED_ROUTES.DASHBOARD);
    }
  }, [loading, navigate, session]);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (session != null) {
    return null;
  }

  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-primary/5 p-3 sm:p-4 md:p-6">
      <CardWrapper
        headerTitle="Two-factor authentication"
        headerLabel="Enter your authenticator code or a backup code to continue"
        // imgUrl="/example.png"
      >
        <Tabs defaultValue="totp">
          <TabsList className="mb-6 grid w-full grid-cols-2">
            <TabsTrigger value="totp">Authenticator</TabsTrigger>
            <TabsTrigger value="backup">Backup code</TabsTrigger>
          </TabsList>

          <TabsContent value="totp">
            <TotpForm />
          </TabsContent>

          <TabsContent value="backup">
            <BackupCodeTab />
          </TabsContent>
        </Tabs>
      </CardWrapper>
    </div>
  );
};

export default TwoFactorPage;