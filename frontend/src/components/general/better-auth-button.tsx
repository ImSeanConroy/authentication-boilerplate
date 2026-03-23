"use client"

import type { ComponentProps } from "react"
import { toast } from "sonner"
import { ActionButton } from "./action-button"

const BetterAuthButton = ({
  action,
  successMessage,
  ...props
}: Omit<ComponentProps<typeof ActionButton>, "action"> & {
  action: () => Promise<{ error: null | { message?: string } }>
  successMessage?: string
}) => {
  return (
    <ActionButton
      {...props}
      action={async () => {
        const res = await action()

        if (res.error) {
          toast.error(res.error.message || "Action failed")
          return { error: true, message: res.error.message || "Action failed" }
        } else {
          toast.success(successMessage || "Action successful")
          return { error: false, message: successMessage }
        }
      }}
    />
  )
}

export default BetterAuthButton;