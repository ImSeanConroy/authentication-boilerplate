import {
  adminClient,
  inferAdditionalFields,
  twoFactorClient,
  usernameClient,
} from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"
import { stripeClient } from "@better-auth/stripe/client"
import { AUTH_ROUTES } from "@/routes/common/route-paths"
import { config } from "@/config"

export const authClient = createAuthClient({
  baseURL: config.BACKEND_URL,
  plugins: [
    twoFactorClient({
      onTwoFactorRedirect: () => {
        window.location.href = AUTH_ROUTES.TWO_FACTOR
      },
    }),
    adminClient(),
    usernameClient(),
    stripeClient({
      subscription: true,
    }),
    inferAdditionalFields({
      user: {
        onboarded: {
          type: "boolean",
        },
        bio: {
          type: "string",
          required: false,
        },
      },
    }),
  ],
})