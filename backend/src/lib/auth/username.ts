export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 30;
export const BIO_MAX_LENGTH = 160;

// Names that could be mistaken for staff or system accounts.
const RESERVED_USERNAMES = new Set([
  "admin",
  "administrator",
  "root",
  "support",
  "help",
  "system",
  "staff",
  "moderator",
  "api",
  "null",
  "undefined",
]);

/**
 * Letters, numbers, underscores and dots; must start with a letter or number
 * and can't be a reserved name. Length is checked by the Better Auth plugin.
 */
export const isValidUsername = (username: string): boolean => {
  const normalized = username.toLowerCase();
  return /^[a-z0-9][a-z0-9_.]*$/.test(normalized) && !RESERVED_USERNAMES.has(normalized);
};
