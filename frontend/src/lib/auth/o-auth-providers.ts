import { FcGoogle } from "react-icons/fc";
import { FaGithub } from "react-icons/fa";

import type { ComponentProps, ElementType } from "react"
import { config } from "@/config";

export const SUPPORTED_OAUTH_PROVIDERS = ["google", "github"] as const
export type SupportedOAuthProvider = (typeof SUPPORTED_OAUTH_PROVIDERS)[number]

const isProviderEnabled = (provider: SupportedOAuthProvider) => {
  if (provider === "google") {
    return config.ENABLE_GOOGLE_AUTH !== "false"
  }
  return config.ENABLE_GITHUB_AUTH !== "false"
}

export const SUPPORTED_OAUTH_PROVIDER_DETAILS: Record<
  SupportedOAuthProvider,
  { name: string; Icon: ElementType<ComponentProps<"svg">> }
> = {
  github: { name: "GitHub", Icon: FaGithub },
  google: { name: "Google", Icon: FcGoogle },
}

export const ENABLED_OAUTH_PROVIDERS = SUPPORTED_OAUTH_PROVIDERS.filter(
  isProviderEnabled
)