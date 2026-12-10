import ConfirmDialog from "@/components/modals/confirm-dialog"
import { useModal } from "@/context/modal-context"
import { useDeleteUser } from "@/hooks/queries/use-admin-queries"

const DeleteUserModal = () => {
  const { isOpen, type, data, onClose } = useModal()
  const user = data?.user
  const mutation = useDeleteUser()

  if (!isOpen || type !== "deleteUser" || !user) return null

  return (
    <ConfirmDialog
      open
      onClose={onClose}
      title="Delete user"
      description={`Permanently delete ${user.email} and all of their data. This cannot be undone.`}
      confirmLabel="Delete user"
      destructive
      onConfirm={() => mutation.mutateAsync(user.id).then(() => true, () => false)}
    />
  )
}

export default DeleteUserModal
