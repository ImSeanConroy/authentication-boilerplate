import { toast } from "sonner"

import { authClient } from "@/lib/auth/auth-client"
import { toFrontendUrl } from "@/lib/auth/auth-urls"
import { AUTH_ROUTES } from "@/routes/common/route-paths"
import ConfirmDialog from "@/components/modals/confirm-dialog"
import { useModal } from "@/context/modal-context"

const SendPasswordResetModal = () => {
  const { isOpen, type, data, onClose } = useModal()
  const user = data?.user

  if (!isOpen || type !== "resetUserPassword" || !user) return null

  return (
    <ConfirmDialog
      open
      onClose={onClose}
      title="Send password reset email"
      description={`${user.email} will get a link to choose a new password. Once they reset it, they'll be signed out of all other sessions.`}
      confirmLabel="Send email"
      onConfirm={async () => {
        const { error } = await authClient.requestPasswordReset({
          email: user.email,
          redirectTo: toFrontendUrl(AUTH_ROUTES.RESET_PASSWORD),
        })
        if (error) {
          toast.error(error.message || "Failed to send password reset email")
          return false
        }
        toast.success(`Password reset email sent to ${user.email}`)
        return true
      }}
    />
  )
}

export default SendPasswordResetModal
