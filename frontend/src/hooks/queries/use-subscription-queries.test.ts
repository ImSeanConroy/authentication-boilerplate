import { renderHook, waitFor } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { useActiveSubscription, useTaskLimit } from "@/hooks/queries/use-subscription-queries"
import { authClient } from "@/lib/auth/auth-client"
import { FREE_PLAN_TASK_LIMIT } from "@/lib/auth/stripe"
import { buildSession, buildSubscription, USER_ID } from "@/test/fixtures"
import { createQueryWrapper, mockSession } from "@/test/utils"

vi.mock("@/lib/auth/auth-client", () => ({
  authClient: { useSession: vi.fn(), subscription: { list: vi.fn() } },
}))

const listSubscriptions = vi.mocked(authClient.subscription.list)

const withSubscriptions = (subscriptions: unknown[]) => {
  mockSession({ data: buildSession() })
  listSubscriptions.mockResolvedValue({ data: subscriptions, error: null } as never)
}

const renderLoaded = async <T,>(hook: () => T) => {
  const { result } = renderHook(hook, { wrapper: createQueryWrapper() })
  await waitFor(() => expect(listSubscriptions).toHaveBeenCalled())
  return result
}

describe("useActiveSubscription", () => {
  it("lists subscriptions for the signed-in user", async () => {
    withSubscriptions([])

    await renderLoaded(() => useActiveSubscription())

    expect(listSubscriptions).toHaveBeenCalledWith({ query: { referenceId: USER_ID } })
  })

  it.each(["active", "trialing"])("treats a %s subscription as the current plan", async (status) => {
    withSubscriptions([buildSubscription({ status, plan: "pro" })])

    const result = await renderLoaded(() => useActiveSubscription())

    await waitFor(() => expect(result.current.plan?.name).toBe("pro"))
  })

  it("ignores canceled subscriptions", async () => {
    withSubscriptions([buildSubscription({ status: "canceled", plan: "pro" })])

    const result = await renderLoaded(() => useActiveSubscription())

    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.activeSubscription).toBeUndefined()
    expect(result.current.plan).toBeUndefined()
  })

  it("surfaces Better Auth errors as a failed query", async () => {
    mockSession({ data: buildSession() })
    listSubscriptions.mockResolvedValue({ data: null, error: { message: "Stripe is down" } } as never)

    const result = await renderLoaded(() => useActiveSubscription())

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(result.current.error?.message).toBe("Stripe is down")
  })
})

describe("useTaskLimit", () => {
  it.each([
    ["no subscription", [], FREE_PLAN_TASK_LIMIT],
    ["basic", [buildSubscription({ plan: "basic" })], 10],
    ["pro (unlimited)", [buildSubscription({ plan: "pro" })], -1],
  ])("%s → %i", async (_label, subscriptions, limit) => {
    withSubscriptions(subscriptions)

    const result = await renderLoaded(() => useTaskLimit())

    await waitFor(() => expect(result.current).toBe(limit))
  })
})
