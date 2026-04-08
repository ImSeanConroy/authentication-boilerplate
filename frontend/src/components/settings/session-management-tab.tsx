"use client"

import { useEffect, useMemo, useState } from "react"
import type { Session } from "better-auth"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import { authClient } from "@/lib/auth/auth-client"
import BetterAuthButton from "@/components/general/better-auth-button"
import LoadingSettings from "@/components/settings/loading-settings"
import SessionCard from "@/components/settings/session-card"

interface SessionManagementTabProps {
  currentSessionToken: string
}

const SessionManagementTab = ({
  currentSessionToken,
}: SessionManagementTabProps) => {
  const [isLoadingSessions, setIsLoadingSessions] = useState(true)
  const [sessions, setSessions] = useState<Session[]>([])

  useEffect(() => {
    let mounted = true

    const loadSessions = async () => {
      const result = await authClient.listSessions()

      if (!mounted) {
        return
      }

      const nextSessions =
        "data" in result && Array.isArray(result.data) ? result.data : []
      setSessions(nextSessions)
      setIsLoadingSessions(false)
    }

    void loadSessions()

    return () => {
      mounted = false
    }
  }, [])

  const refreshSessions = async () => {
    const result = await authClient.listSessions()
    const nextSessions =
      "data" in result && Array.isArray(result.data) ? result.data : []
    setSessions(nextSessions)
  }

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
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-1">
              <CardTitle className="text-base">Manage sessions</CardTitle>
              <CardDescription>
                View your active sessions and sign out of devices you don’t
                recognize.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {sessions.length === 0 ? (
            <div className="rounded-md border p-4 text-sm text-muted-foreground">
              No other active sessions.
            </div>
          ) : (
            <div className="space-y-3">
              {sessions.map((session) => (
                <SessionCard
                  key={session.id}
                  session={session}
                  onRevoked={refreshSessions}
                  isCurrentSession={session == currentSession}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {otherSessions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base text-destructive">
              Revoke other sessions
            </CardTitle>
            <CardDescription>
              Sign out of all other devices where your account is currently
              active.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <BetterAuthButton
              variant="destructive"
              size="sm"
              className="w-full justify-center"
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
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default SessionManagementTab
