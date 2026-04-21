import { twoFactorClient } from "better-auth/plugins"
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