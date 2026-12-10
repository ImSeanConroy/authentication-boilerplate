import type { InferSelectModel } from "drizzle-orm";
import type { task } from "../../src/db/schema.js";

export type TaskRow = InferSelectModel<typeof task>;

export const USER_ID = "user-1";
export const OTHER_USER_ID = "user-2";
export const TASK_ID = "6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b";
export const TIMESTAMP = "2026-07-21T17:45:39.204Z";

/** Builds a task row as returned by Drizzle. */
export const buildTask = (overrides: Partial<TaskRow> = {}): TaskRow => ({
  id: TASK_ID,
  userId: USER_ID,
  title: "Buy groceries",
  description: "Milk, eggs, and bread",
  completed: false,
  createdAt: new Date(TIMESTAMP),
  updatedAt: new Date(TIMESTAMP),
  ...overrides,
});

/** Builds a Better Auth session as stored on `res.locals.session`. */
export const buildSession = (userId = USER_ID) => ({
  user: {
    id: userId,
    name: "Test User",
    email: "test@example.com",
    emailVerified: true,
    image: null,
    onboarded: true,
    twoFactorEnabled: false,
    createdAt: new Date(TIMESTAMP),
    updatedAt: new Date(TIMESTAMP),
  },
  session: {
    id: "session-1",
    userId,
    token: "session-token",
    expiresAt: new Date(TIMESTAMP),
    ipAddress: "127.0.0.1",
    userAgent: "vitest",
    createdAt: new Date(TIMESTAMP),
    updatedAt: new Date(TIMESTAMP),
  },
});
