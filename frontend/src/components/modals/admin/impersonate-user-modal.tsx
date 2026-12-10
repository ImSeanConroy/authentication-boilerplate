import { toast } from "sonner"

import { authClient } from "@/lib/auth/auth-client"
import ConfirmDialog from "@/components/modals/confirm-dialog"
import { useModal } from "@/context/modal-context"

const ImpersonateUserModal = () => {
  const { isOpen, type, data, onClose } = useModal()
  const user = data?.user

  if (!isOpen || type !== "impersonateUser" || !user) return null

  return (
    <ConfirmDialog
      open
      onClose={onClose}
      title="Impersonate user"
      description={`You'll be signed in as ${user.email} for up to 1 hour. Use "Stop impersonating" in the banner to return to your account.`}
      confirmLabel="Impersonate"
      onConfirm={async () => {
        const { error } = await authClient.admin.impersonateUser({ userId: user.id })
        if (error) {
          toast.error(error.message || "Failed to impersonate user")
          return false
        }
        window.location.href = "/"
        return true
      }}
    />
  )
}

export default ImpersonateUserModal
