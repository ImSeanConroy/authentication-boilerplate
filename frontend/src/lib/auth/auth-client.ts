import { adminClient, twoFactorClient } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"
import { stripeClient } from "@better-auth/stripe/client"
import { AUTH_ROUTES } from "@/routes/common/route-paths"
import { inferAdditionalFields } from "better-auth/client/plugins";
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
    stripeClient({
      subscription: true,
    }),
    inferAdditionalFields({
      user: {
        onboarded: {
          type: "boolean"
        }
      }
  })
  ],
})