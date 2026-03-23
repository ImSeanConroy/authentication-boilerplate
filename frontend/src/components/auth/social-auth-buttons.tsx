"use client"

import BetterAuthButton from "@/components/general/better-auth-button";
import { authClient } from "@/lib/auth/auth-client";
import { toFrontendUrl } from "@/lib/auth/auth-urls";
import {
  SUPPORTED_OAUTH_PROVIDER_DETAILS,
  SUPPORTED_OAUTH_PROVIDERS,
} from "@/lib/auth/o-auth-providers"

const SocialAuthButtons = () => {
  return SUPPORTED_OAUTH_PROVIDERS.map(provider => {
    const Icon = SUPPORTED_OAUTH_PROVIDER_DETAILS[provider].Icon

    return (
      <BetterAuthButton
        variant="outline"
        key={provider}
        successMessage={`sucessfully logged in with ${SUPPORTED_OAUTH_PROVIDER_DETAILS[provider].name}`}
        action={() => {
          return authClient.signIn.social({
            provider,
            callbackURL: toFrontendUrl("/"),
          })
        }}
      >
        <Icon />
        {SUPPORTED_OAUTH_PROVIDER_DETAILS[provider].name}
      </BetterAuthButton>
    )
  })
}

export default SocialAuthButtons;