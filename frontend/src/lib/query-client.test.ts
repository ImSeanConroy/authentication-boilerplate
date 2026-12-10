import { useMutation, useQuery } from "@tanstack/react-query"
import { act, renderHook, waitFor } from "@testing-library/react"
import { toast } from "sonner"
import { describe, expect, it, vi } from "vitest"
import { queryClient, subscriptionKeys, taskKeys } from "@/lib/query-client"
import { createQueryWrapper } from "@/test/utils"

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

const runMutation = async (
  mutationFn: () => Promise<unknown>,
  meta?: { successMessage?: string; errorMessage?: string | false }
) => {
  const { result } = renderHook(() => useMutation({ mutationFn, meta }), {
    wrapper: createQueryWrapper(queryClient),
  })
  await act(async () => {
    await result.current.mutateAsync().catch(() => {})
  })
}

const fail = (message: string) => async () => {
  throw new Error(message)
}

describe("queryClient mutation toasts", () => {
  it("shows the success message from meta", async () => {
    await runMutation(async () => "ok", { successMessage: "Task created" })
    expect(toast.success).toHaveBeenCalledWith("Task created")
  })

  it("shows no success toast without a message", async () => {
    await runMutation(async () => "ok")
    expect(toast.success).not.toHaveBeenCalled()
  })

  it("shows the error's message by default", async () => {
    await runMutation(fail("Task limit reached."))
    expect(toast.error).toHaveBeenCalledWith("Task limit reached.")
  })

  it("prefers meta.errorMessage over the error", async () => {
    await runMutation(fail("raw"), { errorMessage: "Friendly message" })
    expect(toast.error).toHaveBeenCalledWith("Friendly message")
  })

  it("suppresses the toast when errorMessage is false", async () => {
    await runMutation(fail("raw"), { errorMessage: false })
    expect(toast.error).not.toHaveBeenCalled()
  })
})

describe("queryClient query toasts", () => {
  const runQuery = async (key: string, meta?: { errorMessage?: string }) => {
    const { result } = renderHook(
      () => useQuery({ queryKey: [key], queryFn: fail("raw"), retry: false, meta }),
      { wrapper: createQueryWrapper(queryClient) }
    )
    await waitFor(() => expect(result.current.isError).toBe(true))
  }

  it("shows meta.errorMessage when a query fails", async () => {
    await runQuery("toast-query", { errorMessage: "Failed to load tasks" })
    expect(toast.error).toHaveBeenCalledWith("Failed to load tasks")
  })

  it("stays quiet for queries without an error message", async () => {
    await runQuery("quiet-query")
    expect(toast.error).not.toHaveBeenCalled()
  })
})

describe("query keys", () => {
  it("scopes lists by user under a shared prefix so invalidation cascades", () => {
    expect(taskKeys.list("u1")).toEqual(["tasks", "u1"])
    expect(taskKeys.list("u1").slice(0, 1)).toEqual(taskKeys.all)
    expect(subscriptionKeys.list("u1")).toEqual(["subscriptions", "u1"])
  })
})
