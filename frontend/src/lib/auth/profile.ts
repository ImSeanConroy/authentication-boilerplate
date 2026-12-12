import z from "zod"

// Keep in sync with backend/src/lib/auth/username.ts.
export const USERNAME_MIN_LENGTH = 3
export const USERNAME_MAX_LENGTH = 30
export const BIO_MAX_LENGTH = 160

export const usernameSchema = z
  .string()
  .trim()
  .min(USERNAME_MIN_LENGTH, { message: `Username must be at least ${USERNAME_MIN_LENGTH} characters` })
  .max(USERNAME_MAX_LENGTH, { message: `Username must be at most ${USERNAME_MAX_LENGTH} characters` })
  .regex(/^[a-zA-Z0-9][a-zA-Z0-9_.]*$/, {
    message: "Use letters, numbers, underscores or dots, starting with a letter or number",
  })

/**
 * A user has finished profile setup once they've picked a username.
 * Admins impersonating a user are never sent to profile setup.
 */
export const needsProfileSetup = (
  session: { user: { username?: string | null }; session: { impersonatedBy?: string | null } } | null | undefined
) => session != null && !session.user.username && !session.session.impersonatedBy
