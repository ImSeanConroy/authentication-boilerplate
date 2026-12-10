import type { UserWithRole } from "better-auth/plugins"

export const USER_ROLES = ["user", "admin"] as const
export type UserRole = (typeof USER_ROLES)[number]

/** Returns true when the user's (comma-separated) role list includes "admin". */
export const isAdminUser = (user?: { role?: string | null } | null) =>
  !!user?.role
    ?.split(",")
    .map((r) => r.trim())
    .includes("admin")

/** Maps a (comma-separated) role list to the single role the admin UI edits. */
export const getUserRole = (role?: string | null): UserRole =>
  isAdminUser({ role }) ? "admin" : "user"

/** Matches Better Auth's default minimum password length. */
export const MIN_PASSWORD_LENGTH = 8

export type AdminUser = UserWithRole

export const BAN_DURATIONS = [
  { label: "1 hour", value: 60 * 60 },
  { label: "1 day", value: 60 * 60 * 24 },
  { label: "7 days", value: 60 * 60 * 24 * 7 },
  { label: "30 days", value: 60 * 60 * 24 * 30 },
  { label: "Permanent", value: 0 },
] as const

export const formatDate = (value?: Date | string | null) =>
  value
    ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(
        new Date(value)
      )
    : "—"

export const formatDateTime = (value?: Date | string | null) =>
  value
    ? new Intl.DateTimeFormat(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(value))
    : "—"
