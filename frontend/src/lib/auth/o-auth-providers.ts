import { FcGoogle } from "react-icons/fc";
import { FaGithub } from "react-icons/fa";

import type { ComponentProps, ElementType } from "react"

export const SUPPORTED_OAUTH_PROVIDERS = ["github", "google"] as const
export type SupportedOAuthProvider = (typeof SUPPORTED_OAUTH_PROVIDERS)[number]

export const SUPPORTED_OAUTH_PROVIDER_DETAILS: Record<
  SupportedOAuthProvider,
  { name: string; Icon: ElementType<ComponentProps<"svg">> }
> = {
  google: { name: "Continue with Google", Icon: FcGoogle },
  github: { name: "Continue with GitHub", Icon: FaGithub },
}