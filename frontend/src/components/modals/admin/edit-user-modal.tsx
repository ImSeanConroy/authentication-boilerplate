import { useState } from "react"
import { toast } from "sonner"

import { authClient } from "@/lib/auth/auth-client"
import { getUserRole, type UserRole } from "@/lib/auth/admin"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import RoleSelect from "@/components/admin/role-select"
import { useModal } from "@/context/modal-context"
import { useUpdateUser } from "@/hooks/queries/use-admin-queries"
import type { AdminUser } from "@/lib/auth/admin"

const EditUserContent = ({ user, onClose }: { user: AdminUser; onClose: () => void }) => {
  const updateUser = useUpdateUser()
  const saving = updateUser.isPending
  const { data: session } = authClient.useSession()
  const isSelf = user.id === session?.user?.id
  const [name, setName] = useState(user.name ?? "")
  const [role, setRole] = useState<UserRole>(getUserRole(user.role))

  const handleSave = async () => {
    const trimmed = name.trim()
    if (!trimmed) {
      toast.error("Name is required")
      return
    }
    updateUser.mutate({ user, name: trimmed, role }, { onSuccess: onClose })
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="dark sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit user</DialogTitle>
          <DialogDescription>{user.email}</DialogDescription>
        </DialogHeader>
        <FieldGroup className="gap-4">
          <Field className="gap-2">
            <FieldLabel htmlFor="admin-edit-name">Name</FieldLabel>
            <Input
              id="admin-edit-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={saving}
            />
          </Field>
          <Field className="gap-2">
            <FieldLabel htmlFor="admin-edit-role">Role</FieldLabel>
            <RoleSelect
              id="admin-edit-role"
              value={role}
              onChange={setRole}
              disabled={saving || isSelf}
            />
            {isSelf && (
              <FieldDescription>
                You can't change your own role.
              </FieldDescription>
            )}
          </Field>
        </FieldGroup>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving && <Spinner />} Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

const EditUserModal = () => {
  const { isOpen, type, data, onClose } = useModal()
  const user = data?.user
  if (!isOpen || type !== "editUser" || !user) return null
  return <EditUserContent key={user.id} user={user} onClose={onClose} />
}

export default EditUserModal
