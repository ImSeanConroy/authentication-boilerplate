"use client"

import { useEffect, useMemo, useState } from "react"
import type { Account } from "better-auth"
import { Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

import {
  ENABLED_OAUTH_PROVIDERS,
  SUPPORTED_OAUTH_PROVIDER_DETAILS,
  type SupportedOAuthProvider,
} from "@/lib/auth/o-auth-providers"
import { PROTECTED_ROUTES } from "@/routes/common/route-paths"
import { authClient } from "@/lib/auth/auth-client"
import { toFrontendUrl } from "@/lib/auth/auth-urls"
import LoadingSettings from "./loading-settings"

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
      callbackURL: toFrontendUrl(PROTECTED_ROUTES.SETTINGS),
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
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Linked accounts</CardTitle>
        <CardDescription>
          View and manage your linked social accounts for faster sign-in.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {ENABLED_OAUTH_PROVIDERS.length === 0 ? (
          <div className="rounded-md border p-4 text-sm text-muted-foreground">
            No social providers are enabled for this environment.
          </div>
        ) : (
          ENABLED_OAUTH_PROVIDERS.map((provider) => {
            const details = SUPPORTED_OAUTH_PROVIDER_DETAILS[provider]
            const linkedAccount = linkedSocialAccounts.find(
              (account) => account.providerId === provider
            )

            return (
              <div
                key={provider}
                className="flex items-center justify-between gap-3 rounded-md border p-3"
              >
                <div className="flex items-center gap-3">
                  <details.Icon className="size-5" />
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
                      variant="destructive"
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
                    className="w-24 justify-center"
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
          })
        )}
      </CardContent>
    </Card>
  )
}

export default SocialAuthTab
