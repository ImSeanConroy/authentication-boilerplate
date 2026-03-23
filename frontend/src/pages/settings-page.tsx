"use client";

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authClient } from "@/lib/auth/auth-client";
import { PROTECTED_ROUTES } from "@/routes/common/route-paths";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ProfileSettingsTab from "@/components/settings/profile-settings-tab";
import SecuritySettingsTab from "@/components/settings/security-settings-tab";
import SocialAuthTab from "@/components/settings/social-auth-tab";
import SessionManagementTab from "@/components/settings/session-management-tab";

type SettingsTab = "profile" | "security" | "sessions" | "social";

const SettingsPage = () => {
  const navigate = useNavigate();
  const { data: session, isPending: loadingSession } = authClient.useSession();
  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");

  if (loadingSession) {
    return (
      <div className="flex min-h-svh w-full items-center justify-center bg-accent p-3 sm:p-4 md:p-6">
        <Card className="w-full max-w-2xl">
          <CardContent className="py-8 text-center text-sm text-muted-foreground">
            Loading your settings...
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!session?.user) {
    navigate(PROTECTED_ROUTES.DASHBOARD);
    return null;
  }

  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-accent p-3 sm:p-4 md:p-6">
      <Card className="w-full max-w-2xl">
        <CardHeader className="space-y-1 pb-2">
          <div className="flex items-center justify-between gap-3">
            <CardTitle className="text-xl">Settings</CardTitle>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => navigate(PROTECTED_ROUTES.DASHBOARD)}
            >
              Back
            </Button>
          </div>
          <CardDescription>Manage your profile, security, sessions, and linked accounts.</CardDescription>
        </CardHeader>

        <CardContent>
          <Tabs
            value={activeTab}
            onValueChange={(value) => setActiveTab(value as SettingsTab)}
            className="space-y-4"
          >
            <TabsList>
              <TabsTrigger value="profile">Profile</TabsTrigger>
              <TabsTrigger value="security">Security</TabsTrigger>
              <TabsTrigger value="sessions">Sessions</TabsTrigger>
              <TabsTrigger value="social">Linked accounts</TabsTrigger>
            </TabsList>

            <TabsContent value="profile">
              <ProfileSettingsTab
                user={{
                  name: session.user.name,
                  email: session.user.email,
                }}
                onSaved={() => navigate(0)}
              />
            </TabsContent>

            <TabsContent value="security">
              <SecuritySettingsTab email={session.user.email} />
            </TabsContent>

            <TabsContent value="sessions">
              <SessionManagementTab currentSessionToken={session.session.token} />
            </TabsContent>

            <TabsContent value="social">
              <SocialAuthTab />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default SettingsPage;
