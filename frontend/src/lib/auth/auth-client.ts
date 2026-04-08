import { twoFactorClient } from "better-auth/plugins"
import { createAuthClient } from "better-auth/react"
import { stripeClient } from "@better-auth/stripe/client"
import { backendBaseUrl } from "./auth-urls"
import { AUTH_ROUTES } from "@/routes/common/route-paths"

export const authClient = createAuthClient({
  baseURL: backendBaseUrl,
  plugins: [
    twoFactorClient({
      onTwoFactorRedirect: () => {
        window.location.href = AUTH_ROUTES.TWO_FACTOR
      },
    }),
    stripeClient({
      subscription: true,
    }),
  ],
})