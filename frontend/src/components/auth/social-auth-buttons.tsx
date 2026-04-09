"use client"

import { ActionButton } from "@/components/general/action-button"
import { authClient } from "@/lib/auth/auth-client"
import { toFrontendUrl } from "@/lib/auth/auth-urls"
import {
  ENABLED_OAUTH_PROVIDERS,
  SUPPORTED_OAUTH_PROVIDER_DETAILS,
} from "@/lib/auth/o-auth-providers"
import { PROTECTED_ROUTES } from "@/routes/common/route-paths"

const SocialAuthButtons = () => {
  return (
    <div className="flex flex-row gap-3">
      {ENABLED_OAUTH_PROVIDERS.map((provider) => {
        const Icon = SUPPORTED_OAUTH_PROVIDER_DETAILS[provider].Icon

        return (
          <ActionButton
            variant="outline"
            className="flex-1"
            key={provider}
            action={async () => {
              const result = await authClient.signIn.social({
                provider,
                callbackURL: toFrontendUrl(PROTECTED_ROUTES.DASHBOARD),
              })

              if (result?.error) {
                return {
                  error: true,
                  message:
                    result.error.message ||
                    `Failed to sign in with ${provider}`,
                }
              }

              return {
                error: false,
              }
            }}
          >
            <Icon />
            {SUPPORTED_OAUTH_PROVIDER_DETAILS[provider].name}
          </ActionButton>
        )
      })}
    </div>
  )
}

export default SocialAuthButtons
