import { Monitor, Smartphone, Trash2 } from "lucide-react"
import type { Session } from "better-auth"
import { Badge } from "@/components/ui/badge"

import { authClient } from "@/lib/auth/auth-client"
import BetterAuthButton from "@/components/general/better-auth-button"

interface SessionCardProps {
  session: Session
  isCurrentSession?: boolean
  onRevoked?: () => Promise<void>
}

const formatDate = (value: Date | string) => {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value))
}

const formatUserAgent = (userAgent?: string | null) => {
  if (!userAgent) {
    return "Unknown device"
  }

  const normalized = userAgent.toLowerCase()

  const browser = normalized.includes("firefox")
    ? "Firefox"
    : normalized.includes("edg")
      ? "Edge"
      : normalized.includes("chrome")
        ? "Chrome"
        : normalized.includes("safari")
          ? "Safari"
          : normalized.includes("opera") || normalized.includes("opr/")
            ? "Opera"
            : null

  const os =
    normalized.includes("iphone") || normalized.includes("ipad")
      ? "iOS"
      : normalized.includes("android")
        ? "Android"
        : normalized.includes("mac os x") || normalized.includes("macintosh")
          ? "macOS"
          : normalized.includes("windows")
            ? "Windows"
            : normalized.includes("linux")
              ? "Linux"
              : null

  if (browser && os) {
    return `${browser}, ${os}`
  }

  return browser || os || "Unknown device"
}

const SessionCard = ({
  session,
  isCurrentSession = false,
  onRevoked,
}: SessionCardProps) => {
  const userAgentLabel = formatUserAgent(session.userAgent)
  const isMobile = /iphone|ipad|android|mobile/i.test(session.userAgent ?? "")

  return (
    <div className="flex items-center justify-between gap-3 rounded-md border p-4">
      <div className="flex items-center gap-3">
        <div className="rounded-md bg-muted p-2">
          {isMobile ? (
            <Smartphone className="size-4" />
          ) : (
            <Monitor className="size-4" />
          )}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium">{userAgentLabel}</p>
            {isCurrentSession && (
              <Badge variant="secondary" className="text-xs">Current</Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            Created {formatDate(session.createdAt)}. Expires{" "}
            {formatDate(session.expiresAt)}.
          </p>
        </div>
      </div>

      {!isCurrentSession ? (
        <BetterAuthButton
          variant="destructive"
          size="sm"
          className="w-24 justify-center"
          action={async () => {
            const result = await authClient.revokeSession({
              token: session.token,
            })

            if (!result.error) {
              await onRevoked?.()
            }

            return result
          }}
          successMessage="Session revoked"
        >
          <Trash2 />
          Revoke
        </BetterAuthButton>
      ) : null}
    </div>
  )
}

export default SessionCard
