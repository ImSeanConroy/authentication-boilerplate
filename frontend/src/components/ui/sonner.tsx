"use client"

import { Toaster, type ToasterProps } from "sonner"
import { useTheme } from "@/components/theme-provider"

export function Sonner(props: ToasterProps) {
  const { theme = "system" } = useTheme()

  return <Toaster theme={theme} {...props} />
}