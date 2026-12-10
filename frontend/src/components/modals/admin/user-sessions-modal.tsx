import { UAParser } from "ua-parser-js"

import { formatDateTime } from "@/lib/auth/admin"
import { useModal } from "@/context/modal-context"
import {
  useAdminUserSessions,
  useRevokeAllUserSessions,
  useRevokeUserSession,
} from "@/hooks/queries/use-admin-queries"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

const describeAgent = (ua?: string | null) => {
  if (!ua) return "Unknown device"
  const { browser, os } = UAParser(ua)
  return [browser.name, os.name].filter(Boolean).join(" on ") || "Unknown device"
}

const UserSessionsModal = () => {
  const { isOpen, type, data, onClose } = useModal()
  const user = data?.user
  const isModalOpen = isOpen && type === "userSessions" && !!user
  const { data: sessions = [], isPending } = useAdminUserSessions(
    isModalOpen ? user?.id : undefined
  )
  const revokeSession = useRevokeUserSession()
  const revokeAll = useRevokeAllUserSessions()
  const busy = revokeSession.isPending || revokeAll.isPending

  if (!isModalOpen || !user) return null

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="dark sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Sessions</DialogTitle>
          <DialogDescription>Active sessions for {user.email}.</DialogDescription>
        </DialogHeader>
        <div className="max-h-80 space-y-2 overflow-y-auto">
          {isPending ? (
            <div className="flex justify-center py-6">
              <Spinner />
            </div>
          ) : sessions.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No active sessions.
            </p>
          ) : (
            sessions.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between gap-3 rounded-lg border p-3 text-sm"
              >
                <div className="grid min-w-0 gap-0.5">
                  <span className="truncate font-medium">
                    {describeAgent(s.userAgent)}
                    {s.impersonatedBy && (
                      <span className="ml-1 text-xs text-amber-500">(impersonated)</span>
                    )}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {s.ipAddress || "Unknown IP"} · Created {formatDateTime(s.createdAt)} ·
                    Expires {formatDateTime(s.expiresAt)}
                  </span>
                </div>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => revokeSession.mutate(s.token)}
                  disabled={busy}
                >
                  {revokeSession.isPending && revokeSession.variables === s.token && <Spinner />}{" "}
                  Revoke
                </Button>
              </div>
            ))
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="destructive"
            onClick={() => revokeAll.mutate(user.id)}
            disabled={busy || sessions.length === 0}
          >
            {revokeAll.isPending && <Spinner />} Revoke all
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default UserSessionsModal
