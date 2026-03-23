"use client";

import { useEffect, useMemo, useState } from "react";
import type { Session } from "better-auth";
import { Monitor, Smartphone, Trash2 } from "lucide-react";
import BetterAuthButton from "@/components/general/better-auth-button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { authClient } from "@/lib/auth/auth-client";

interface SessionManagementTabProps {
  currentSessionToken: string;
}

const SessionManagementTab = ({ currentSessionToken }: SessionManagementTabProps) => {
  const [isLoadingSessions, setIsLoadingSessions] = useState(true);
  const [sessions, setSessions] = useState<Session[]>([]);

  useEffect(() => {
    let mounted = true;

    const loadSessions = async () => {
      const result = await authClient.listSessions();

      if (!mounted) {
        return;
      }

      const nextSessions = "data" in result && Array.isArray(result.data) ? result.data : [];
      setSessions(nextSessions);
      setIsLoadingSessions(false);
    };

    void loadSessions();

    return () => {
      mounted = false;
    };
  }, []);

  const refreshSessions = async () => {
    const result = await authClient.listSessions();
    const nextSessions = "data" in result && Array.isArray(result.data) ? result.data : [];
    setSessions(nextSessions);
  };

  const currentSession = useMemo(
    () => sessions.find((session) => session.token === currentSessionToken),
    [currentSessionToken, sessions],
  );

  const otherSessions = useMemo(
    () => sessions.filter((session) => session.token !== currentSessionToken),
    [currentSessionToken, sessions],
  );

  if (isLoadingSessions) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-sm text-muted-foreground">
          Loading active sessions...
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {currentSession ? (
        <SessionCard session={currentSession} isCurrentSession />
      ) : null}

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-1">
              <CardTitle className="text-base">Other active sessions</CardTitle>
              <CardDescription>
                Review devices where your account is signed in and revoke access when needed.
              </CardDescription>
            </div>

            {otherSessions.length > 0 ? (
              <BetterAuthButton
                variant="destructive"
                size="sm"
                className="w-40 justify-center"
                action={async () => {
                  const result = await authClient.revokeOtherSessions();

                  if (!result.error) {
                    await refreshSessions();
                  }

                  return result;
                }}
                successMessage="Other sessions revoked"
              >
                Revoke other sessions
              </BetterAuthButton>
            ) : null}
          </div>
        </CardHeader>
        <CardContent>
          {otherSessions.length === 0 ? (
            <div className="rounded-md border p-4 text-sm text-muted-foreground">
              No other active sessions.
            </div>
          ) : (
            <div className="space-y-3">
              {otherSessions.map((session) => (
                <SessionCard
                  key={session.id}
                  session={session}
                  onRevoked={refreshSessions}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

interface SessionCardProps {
  session: Session;
  isCurrentSession?: boolean;
  onRevoked?: () => Promise<void>;
}

const SessionCard = ({ session, isCurrentSession = false, onRevoked }: SessionCardProps) => {
  const userAgentLabel = formatUserAgent(session.userAgent);
  const isMobile = /iphone|ipad|android|mobile/i.test(session.userAgent ?? "");

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <CardTitle className="text-base">{userAgentLabel}</CardTitle>
            <CardDescription>
              Created {formatDate(session.createdAt)}. Expires {formatDate(session.expiresAt)}.
            </CardDescription>
          </div>
          {isCurrentSession ? <Badge>Current session</Badge> : null}
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            {isMobile ? <Smartphone className="size-4" /> : <Monitor className="size-4" />}
            <span>{session.ipAddress || "IP unavailable"}</span>
          </div>

          {!isCurrentSession ? (
            <BetterAuthButton
              variant="destructive"
              size="sm"
              className="w-24 justify-center"
              action={async () => {
                const result = await authClient.revokeSession({ token: session.token });

                if (!result.error) {
                  await onRevoked?.();
                }

                return result;
              }}
              successMessage="Session revoked"
            >
              <Trash2 />
              Revoke
            </BetterAuthButton>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
};

function formatDate(value: Date | string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function formatUserAgent(userAgent?: string | null) {
  if (!userAgent) {
    return "Unknown device";
  }

  const normalized = userAgent.toLowerCase();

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
            : null;

  const os = normalized.includes("iphone") || normalized.includes("ipad")
    ? "iOS"
    : normalized.includes("android")
      ? "Android"
      : normalized.includes("mac os x") || normalized.includes("macintosh")
        ? "macOS"
        : normalized.includes("windows")
          ? "Windows"
          : normalized.includes("linux")
            ? "Linux"
            : null;

  if (browser && os) {
    return `${browser}, ${os}`;
  }

  return browser || os || "Unknown device";
}

export default SessionManagementTab;