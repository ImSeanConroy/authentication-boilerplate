"use client"

import { useEffect, useState } from "react"
import type { Account } from "better-auth"
import { authClient } from "@/lib/auth/auth-client"
import ChangePasswordForm from "@/components/settings/forms/change-password-form"
import SetPasswordButton from "@/components/settings/set-password-button"
import TwoFactorAuthentication from "@/components/settings/two-factor-authentication"
import LoadingSettings from "@/components/settings/loading-settings"
import SettingsHeader from "@/components/settings/settings-header"
import DropdownWrapper from "@/components/settings/dropdown-wrapper"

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
    <>
      <SettingsHeader
        title={hasPasswordAccount ? "Change password" : "Set password"}
        description={
          hasPasswordAccount
            ? "Update your password for improved account security."
            : "We will send a password setup email to your inbox."
        }
      />
      <div className="space-y-2">
        <DropdownWrapper
          title={hasPasswordAccount ? "Update your account password." : "Add password sign-in to your account."}
          description={hasPasswordAccount ? "Choose a strong password you don't use elsewhere." : "A setup email will be sent to your inbox."}
          toggleButtonText={{
            open: "Hide",
            closed: hasPasswordAccount ? "Change Password" : "Set Password",
          }}
        >
          {hasPasswordAccount ? (
            <ChangePasswordForm />
          ) : (
            <SetPasswordButton email={email} />
          )}
        </DropdownWrapper>
      </div>

      <SettingsHeader
        title="Two-factor authentication"
        description="Add an extra verification step to protect your account."
      />
      <div className="space-y-2">
        <DropdownWrapper
          title={isTwoFactorEnabled ? "Two-factor authentication is enabled." : "Two-factor authentication is disabled."}
          description="Require a verification code in addition to your password."
          toggleButtonText={{
            open: "Hide",
            closed: isTwoFactorEnabled ? "Manage 2FA" : "Enable 2FA",
          }}
        >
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
        </DropdownWrapper>
      </div>
    </>
  )
}

export default SecuritySettingsTab
