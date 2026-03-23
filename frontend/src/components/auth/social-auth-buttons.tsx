"use client"

import { ActionButton } from "@/components/general/action-button";
import { authClient } from "@/lib/auth/auth-client";
import { toFrontendUrl } from "@/lib/auth/auth-urls";
import {
  ENABLED_OAUTH_PROVIDERS,
  SUPPORTED_OAUTH_PROVIDER_DETAILS,
} from "@/lib/auth/o-auth-providers"

const SocialAuthButtons = () => {
  return ENABLED_OAUTH_PROVIDERS.map(provider => {
    const Icon = SUPPORTED_OAUTH_PROVIDER_DETAILS[provider].Icon

    return (
      <ActionButton
        variant="outline"
        className="w-full"
        key={provider}
        action={async () => {
          const result = await authClient.signIn.social({
            provider,
            callbackURL: toFrontendUrl("/"),
          })

          if (result?.error) {
            return {
              error: true,
              message: result.error.message || `Failed to sign in with ${provider}`,
            }
          }

          return {
            error: false,
          }
        }}
      >
        <Icon />
        Continue with {SUPPORTED_OAUTH_PROVIDER_DETAILS[provider].name}
      </ActionButton>
    )
  })
}

export default SocialAuthButtons;