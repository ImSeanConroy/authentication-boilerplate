import { FcGoogle } from "react-icons/fc";
import { FaGithub } from "react-icons/fa";

import type { ComponentProps, ElementType } from "react"

export const SUPPORTED_OAUTH_PROVIDERS = ["github", "google"] as const
export type SupportedOAuthProvider = (typeof SUPPORTED_OAUTH_PROVIDERS)[number]

const isProviderEnabled = (provider: SupportedOAuthProvider) => {
  if (provider === "google") {
    return import.meta.env.VITE_ENABLE_GOOGLE_AUTH !== "false"
  }

  return import.meta.env.VITE_ENABLE_GITHUB_AUTH !== "false"
}

export const SUPPORTED_OAUTH_PROVIDER_DETAILS: Record<
  SupportedOAuthProvider,
  { name: string; Icon: ElementType<ComponentProps<"svg">> }
> = {
  google: { name: "Continue with Google", Icon: FcGoogle },
  github: { name: "Continue with GitHub", Icon: FaGithub },
}

export const ENABLED_OAUTH_PROVIDERS = SUPPORTED_OAUTH_PROVIDERS.filter(
  isProviderEnabled
)