import { createAuthClient } from "better-auth/react"
import { backendBaseUrl } from "./auth-urls"

export const authClient = createAuthClient({
  baseURL: backendBaseUrl,
  plugins: [],
})