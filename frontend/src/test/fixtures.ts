import type { Task } from "@/lib/api/tasks"

export const USER_ID = "user-1"
export const TASK_ID = "6f1c2a3b-4d5e-4f60-8a7b-9c0d1e2f3a4b"
export const TIMESTAMP = "2026-07-21T17:45:39.204Z"

export const buildTask = (overrides: Partial<Task> = {}): Task => ({
  id: TASK_ID,
  userId: USER_ID,
  title: "Buy groceries",
  description: "Milk, eggs, and bread",
  completed: false,
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP,
  ...overrides,
})

export const buildSession = (userOverrides: Record<string, unknown> = {}) => ({
  user: {
    id: USER_ID,
    name: "Test User",
    email: "test@example.com",
    username: "testuser",
    emailVerified: true,
    image: null,
    onboarded: true,
    twoFactorEnabled: false,
    createdAt: new Date(TIMESTAMP),
    updatedAt: new Date(TIMESTAMP),
    ...userOverrides,
  },
  session: {
    id: "session-1",
    userId: USER_ID,
    token: "session-token",
    expiresAt: new Date(TIMESTAMP),
    createdAt: new Date(TIMESTAMP),
    updatedAt: new Date(TIMESTAMP),
  },
})

export const buildSubscription = (overrides: Record<string, unknown> = {}) => ({
  id: "sub-1",
  plan: "basic",
  referenceId: USER_ID,
  status: "active",
  ...overrides,
})
