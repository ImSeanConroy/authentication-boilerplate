import ConfirmDialog from "@/components/modals/confirm-dialog"
import { useModal } from "@/context/modal-context"
import { useUnbanUser } from "@/hooks/queries/use-admin-queries"

const UnbanUserModal = () => {
  const { isOpen, type, data, onClose } = useModal()
  const user = data?.user
  const mutation = useUnbanUser()

  if (!isOpen || type !== "unbanUser" || !user) return null

  return (
    <ConfirmDialog
      open
      onClose={onClose}
      title="Unban user"
      description={`${user.email} will be able to sign in again.`}
      confirmLabel="Unban"
      onConfirm={() => mutation.mutateAsync(user.id).then(() => true, () => false)}
    />
  )
}

export default UnbanUserModal
