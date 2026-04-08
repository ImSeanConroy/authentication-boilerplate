"use client"

import { useEffect, useState } from "react"
import type { Account } from "better-auth"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import { authClient } from "@/lib/auth/auth-client"
import ChangePasswordForm from "@/components/settings/change-password-form"
import SetPasswordButton from "@/components/settings/set-password-button"
import TwoFactorAuthentication from "@/components/settings/two-factor-authentication"
import LoadingSettings from "@/components/settings/loading-settings"

interface SecuritySettingsTabProps {
  email: string
  isTwoFactorEnabled: boolean
  onStatusChanged: () => void
}

const SecuritySettingsTab = ({
  email,
  isTwoFactorEnabled,
  onStatusChanged,
}: SecuritySettingsTabProps) => {
  const [isLoadingAccounts, setIsLoadingAccounts] = useState(true)
  const [hasPasswordAccount, setHasPasswordAccount] = useState(false)

  useEffect(() => {
    let mounted = true

    const loadAccounts = async () => {
      const result = await authClient.listAccounts()

      if (!mounted) {
        return
      }

      const accounts: Account[] =
        "data" in result && Array.isArray(result.data) ? result.data : []

      setHasPasswordAccount(
        accounts.some((account) => account.providerId === "credential")
      )
      setIsLoadingAccounts(false)
    }

    void loadAccounts()

    return () => {
      mounted = false
    }
  }, [])

  if (isLoadingAccounts) {
    return <LoadingSettings message="Loading acount information" />
  }

  return (
    <div className="space-y-4">
      {hasPasswordAccount ? (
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
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <CardTitle className="text-base">
              Two-factor authentication
            </CardTitle>
            <Badge variant={isTwoFactorEnabled ? "default" : "secondary"}>
              {isTwoFactorEnabled ? "Enabled" : "Disabled"}
            </Badge>
          </div>
          <CardDescription>
            Add an extra verification step to protect your account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {hasPasswordAccount ? (
            <TwoFactorAuthentication
              isEnabled={isTwoFactorEnabled}
              onStatusChanged={onStatusChanged}
            />
          ) : (
            <div className="rounded-md border p-4 text-sm text-muted-foreground">
              You need to set a password before you can enable two-factor
              authentication.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default SecuritySettingsTab
