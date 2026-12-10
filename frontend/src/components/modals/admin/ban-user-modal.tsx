import { useState } from "react"

import { BAN_DURATIONS } from "@/lib/auth/admin"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useModal } from "@/context/modal-context"
import { useBanUser } from "@/hooks/queries/use-admin-queries"
import type { AdminUser } from "@/lib/auth/admin"

const BanUserContent = ({ user, onClose }: { user: AdminUser; onClose: () => void }) => {
  const banUser = useBanUser()
  const saving = banUser.isPending
  const [reason, setReason] = useState("")
  const [duration, setDuration] = useState<string>(String(BAN_DURATIONS[1].value))

  const handleBan = () => {
    const seconds = Number(duration)
    banUser.mutate(
      {
        userId: user.id,
        reason: reason.trim() || undefined,
        expiresInSeconds: seconds > 0 ? seconds : undefined,
      },
      { onSuccess: onClose }
    )
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="dark sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Ban user</DialogTitle>
          <DialogDescription>
            {user.email} will be signed out of all sessions and blocked from
            signing in.
          </DialogDescription>
        </DialogHeader>
        <FieldGroup className="gap-4">
          <Field className="gap-2">
            <FieldLabel htmlFor="admin-ban-reason">Reason (optional)</FieldLabel>
            <Input
              id="admin-ban-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Spam"
              disabled={saving}
            />
          </Field>
          <Field className="gap-2">
            <FieldLabel htmlFor="admin-ban-duration">Duration</FieldLabel>
            <Select value={duration} onValueChange={setDuration} disabled={saving}>
              <SelectTrigger id="admin-ban-duration" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="dark">
                {BAN_DURATIONS.map((d) => (
                  <SelectItem key={d.value} value={String(d.value)}>
                    {d.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </FieldGroup>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleBan} disabled={saving}>
            {saving && <Spinner />} Ban user
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** Mounts the content only while open, keyed by user, so its form state starts fresh. */
const BanUserModal = () => {
  const { isOpen, type, data, onClose } = useModal()
  const user = data?.user
  if (!isOpen || type !== "banUser" || !user) return null
  return <BanUserContent key={user.id} user={user} onClose={onClose} />
}

export default BanUserModal
