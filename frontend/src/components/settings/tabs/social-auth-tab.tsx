"use client"

import { useEffect, useMemo, useState } from "react"
import type { Account } from "better-auth"
import { CheckCircle2, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import SettingsHeader from "@/components/settings/settings-header"

import {
  ENABLED_OAUTH_PROVIDERS,
  SUPPORTED_OAUTH_PROVIDER_DETAILS,
  type SupportedOAuthProvider,
} from "@/lib/auth/o-auth-providers"
import { PROTECTED_ROUTES } from "@/routes/common/route-paths"
import { authClient } from "@/lib/auth/auth-client"
import { toFrontendUrl } from "@/lib/auth/auth-urls"
import LoadingSettings from "../loading-settings"

const SocialAuthTab = () => {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [loadingAccounts, setLoadingAccounts] = useState(true)

  const linkedSocialAccounts = useMemo(
    () => accounts.filter((account) => account.providerId !== "credential"),
    [accounts]
  )

  const canRemoveAccount = accounts.length > 1

  useEffect(() => {
    let mounted = true

    const loadAccounts = async () => {
      const result = await authClient.listAccounts()
      if (!mounted) {
        return
      }

      const nextAccounts =
        "data" in result && Array.isArray(result.data) ? result.data : []
      setAccounts(nextAccounts)
      setLoadingAccounts(false)
    }

    void loadAccounts()

    return () => {
      mounted = false
    }
  }, [])

  const refreshAccounts = async () => {
    const result = await authClient.listAccounts()
    const nextAccounts =
      "data" in result && Array.isArray(result.data) ? result.data : []
    setAccounts(nextAccounts)
  }

  const linkSocialAccount = async (provider: SupportedOAuthProvider) => {
    const result = await authClient.linkSocial({
      provider,
      callbackURL: toFrontendUrl(PROTECTED_ROUTES.DASHBOARD),
    })

    if (result.error) {
      return {
        error: true,
        message: result.error.message || "Failed to link social account",
      }
    }

    return { error: false }
  }

  const unlinkSocialAccount = async (provider: SupportedOAuthProvider) => {
    const account = linkedSocialAccounts.find(
      (item) => item.providerId === provider
    )
    if (account == null) {
      return {
        error: true,
        message: "Linked account not found",
      }
    }

    const result = await authClient.unlinkAccount({
      accountId: account.accountId,
      providerId: provider,
    })

    if (result.error) {
      return {
        error: true,
        message: result.error.message || "Failed to unlink account",
      }
    }

    await refreshAccounts()
    return { error: false, message: "Account unlinked" }
  }

  if (loadingAccounts) {
    return <LoadingSettings message="Loading linked accounts..." />
  }

  return (
    <>
      <SettingsHeader
        title="Linked accounts"
        description="Control how you access your account. You must have at least one login method linked."
      />

      {/* Summary */}
      <div className="flex items-center gap-2 rounded-lg border border-muted-foreground/40 p-3">
        <CheckCircle2 className="size-4 text-muted-foreground" />
        <p className="text-sm">
          <span className="font-medium">{linkedSocialAccounts.length}</span>{" "}
          <span className="text-muted-foreground">
            of {ENABLED_OAUTH_PROVIDERS.length} providers linked
          </span>
        </p>
        {!canRemoveAccount && (
          <Badge variant="outline" className="ml-auto text-[10px] bg-accent-foreground/10">
            Minimum 1 authentication method required
          </Badge>
        )}
      </div>

      {ENABLED_OAUTH_PROVIDERS.length === 0 ? (
        <div className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
          No social providers are enabled for this environment.
        </div>
      ) : (
        <div className="space-y-2">
          {ENABLED_OAUTH_PROVIDERS.map((provider) => {
            const details = SUPPORTED_OAUTH_PROVIDER_DETAILS[provider]
            const linkedAccount = linkedSocialAccounts.find(
              (account) => account.providerId === provider
            )

            return (
              <div
                key={provider}
                className={`flex items-center justify-between gap-3 rounded-lg border p-3 transition-colors ${
                  linkedAccount ? "border-primary/20 bg-primary/5" : "border border-muted-foreground/40"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`rounded-md p-2 ${linkedAccount ? "bg-primary/10 " : "border border border-muted-foreground/40"}`}>
                    <details.Icon className="size-5" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{details.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {linkedAccount
                        ? `Linked on ${new Date(linkedAccount.createdAt).toLocaleDateString()}`
                        : "Not linked"}
                    </p>
                  </div>
                </div>

                {linkedAccount ? (
                  <div className="flex flex-row items-center gap-3">
                    {!canRemoveAccount && (
                      <Badge
                        variant="secondary"
                        className="min-w-24 justify-center px-2 py-1 text-xs whitespace-nowrap"
                      >
                        You can’t remove your only sign-in method
                      </Badge>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="w-24 justify-center"
                      disabled={!canRemoveAccount}
                      onClick={async () => {
                        const result = await unlinkSocialAccount(provider)
                        if (result.error) {
                          toast.error(
                            result.message || "Failed to unlink account"
                          )
                        } else {
                          toast.success(result.message || "Account unlinked")
                        }
                      }}
                    >
                      <Trash2 />
                      Unlink
                    </Button>
                  </div>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="w-24 justify-center "
                    onClick={async () => {
                      const result = await linkSocialAccount(provider)
                      if (result.error) {
                        toast.error(result.message || "Failed to link account")
                      }
                    }}
                  >
                    <Plus />
                    Link
                  </Button>
                )}
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}

export default SocialAuthTab
