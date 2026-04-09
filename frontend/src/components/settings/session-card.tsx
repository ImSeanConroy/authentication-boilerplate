import { Globe, Monitor, Smartphone, Tablet, Trash2 } from "lucide-react"
import type { Session } from "better-auth"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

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

const formatRelativeTime = (value: Date | string) => {
  const now = Date.now()
  const date = new Date(value).getTime()
  const diffMs = now - date
  const diffMin = Math.floor(diffMs / 60_000)

  if (diffMin < 1) return "Just now"
  if (diffMin < 60) return `${diffMin}m ago`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return `${diffHr}h ago`
  const diffDay = Math.floor(diffHr / 24)
  if (diffDay < 30) return `${diffDay}d ago`
  return formatDate(value)
}

const parseUserAgent = (userAgent?: string | null) => {
  if (!userAgent) return { browser: null, os: null, device: "desktop" as const }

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

  const device = normalized.includes("ipad") || normalized.includes("tablet")
    ? "tablet" as const
    : /iphone|android.*mobile|mobile/i.test(userAgent)
      ? "mobile" as const
      : "desktop" as const

  return { browser, os, device }
}

const DeviceIcon = ({ device }: { device: "desktop" | "mobile" | "tablet" }) => {
  switch (device) {
    case "mobile": return <Smartphone className="size-5" />
    case "tablet": return <Tablet className="size-5" />
    default: return <Monitor className="size-5" />
  }
}

const SessionCard = ({
  session,
  isCurrentSession = false,
  onRevoked,
}: SessionCardProps) => {
  const { browser, os, device } = parseUserAgent(session.userAgent)
  const deviceLabel = browser && os ? `${browser} on ${os}` : browser || os || "Unknown device"
  const ipAddress = (session as Session & { ipAddress?: string }).ipAddress

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 rounded-lg border p-4 py-3 transition-colors",
        isCurrentSession && "border-primary/30 bg-primary/5"
      )}
    >
      <div className="flex items-center gap-3">
        <div className="relative rounded-md bg-muted p-2.5 border">
          <DeviceIcon device={device} />
          {isCurrentSession && (
            <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-green-500 ring-2 ring-background" />
          )}
        </div>
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium">{deviceLabel}</p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            {ipAddress && (
              <>
                <Globe className="size-3" />
                <span>{ipAddress}</span>
                <span>·</span>
              </>
            )}
            <span>Active {formatRelativeTime(session.updatedAt)}</span>
          </div>
          <p className="text-[11px] text-muted-foreground/60">
            Created {formatDate(session.createdAt)} · Expires {formatDate(session.expiresAt)}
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
