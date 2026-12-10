"use client"

import { useMemo } from "react"
import { authClient } from "@/lib/auth/auth-client"
import {
  useInvalidateSessions,
  useSessions,
} from "@/hooks/queries/use-session-queries"
import BetterAuthButton from "@/components/general/better-auth-button"
import LoadingSettings from "@/components/settings/loading-settings"
import SessionCard from "@/components/settings/session-card"
import SettingsHeader from "@/components/settings/settings-header"
import DropdownWrapper from "@/components/settings/dropdown-wrapper"

interface SessionManagementTabProps {
  currentSessionToken: string
}

const SessionManagementTab = ({
  currentSessionToken,
}: SessionManagementTabProps) => {
  const { data: sessions = [], isPending: isLoadingSessions } = useSessions()
  const refreshSessions = useInvalidateSessions()

  const currentSession = useMemo(
    () => sessions.find((session) => session.token === currentSessionToken),
    [currentSessionToken, sessions]
  )

  const otherSessions = useMemo(
    () => sessions.filter((session) => session.token !== currentSessionToken),
    [currentSessionToken, sessions]
  )

  if (isLoadingSessions) {
    return <LoadingSettings message="Loading active sessions..." />
  }

  return (
    <>
      {sessions.length === 0 ? (
        <div className="rounded-md border border-dashed p-6 text-center text-sm text-muted-foreground">
          No active sessions found.
        </div>
      ) : (
        <>
          {currentSession && (
            <>
              <SettingsHeader
                title="Current session"
                description="The device you're using right now."
              />
              <SessionCard
                session={currentSession}
                onRevoked={refreshSessions}
                isCurrentSession
              />
            </>
          )}

          {otherSessions.length > 0 && (
            <>
              <SettingsHeader
                title={`Other sessions (${otherSessions.length})`}
                description="Devices where your account is also signed in."
              />
              <div className="space-y-2">
                {otherSessions.map((session) => (
                  <SessionCard
                    key={session.id}
                    session={session}
                    onRevoked={refreshSessions}
                  />
                ))}
              </div>
            </>
          )}
        </>
      )}

      {otherSessions.length > 0 && (
        <>
          <SettingsHeader
            title="Revoke other sessions"
            description="Sign out of all other devices where your account is currently active."
          />
          <div className="space-y-2">
            <DropdownWrapper
              title="This will sign you out of all other devices."
              description="Your current session will remain active."
              toggleButtonText={{ open: "Hide", closed: "Revoke Sessions" }}
            >
              <BetterAuthButton
                variant="destructive"
                className="w-full"
                size="sm"
                action={async () => {
                  const result = await authClient.revokeOtherSessions()
                  if (!result.error) {
                    await refreshSessions()
                  }
                  return result
                }}
                successMessage="Other sessions revoked"
              >
                Revoke other sessions
              </BetterAuthButton>
            </DropdownWrapper>
          </div>
        </>
      )}
    </>
  )
}

export default SessionManagementTab
