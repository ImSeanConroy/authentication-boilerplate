import { renderHook, waitFor } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { authClient } from "@/lib/auth/auth-client"
import { useIsAdmin } from "@/lib/auth/use-is-admin"
import { buildSession } from "@/test/fixtures"
import { createQueryWrapper, createTestQueryClient, mockSession } from "@/test/utils"

vi.mock("@/lib/auth/auth-client", () => ({
  authClient: { useSession: vi.fn(), admin: { hasPermission: vi.fn() } },
}))

const hasPermission = vi.mocked(authClient.admin.hasPermission)

describe("useIsAdmin", () => {
  it("trusts the admin role without asking the server", () => {
    mockSession({ data: buildSession({ role: "user,admin" }) })

    const { result } = renderHook(() => useIsAdmin(), { wrapper: createQueryWrapper() })

    expect(result.current).toEqual({ isAdmin: true, isPending: false })
    expect(hasPermission).not.toHaveBeenCalled()
  })

  it("is not an admin while signed out", () => {
    mockSession({ data: null })

    const { result } = renderHook(() => useIsAdmin(), { wrapper: createQueryWrapper() })

    expect(result.current).toEqual({ isAdmin: false, isPending: false })
  })

  it("is pending while the session loads", () => {
    mockSession({ data: null, isPending: true })

    const { result } = renderHook(() => useIsAdmin(), { wrapper: createQueryWrapper() })

    expect(result.current.isPending).toBe(true)
  })

  it("asks the server once for users without the role, shared between callers", async () => {
    mockSession({ data: buildSession({ role: "user" }) })
    hasPermission.mockResolvedValue({ data: { success: true }, error: null } as never)
    const wrapper = createQueryWrapper(createTestQueryClient())

    const first = renderHook(() => useIsAdmin(), { wrapper })
    const second = renderHook(() => useIsAdmin(), { wrapper })

    await waitFor(() => expect(first.result.current).toEqual({ isAdmin: true, isPending: false }))
    expect(second.result.current.isAdmin).toBe(true)
    expect(hasPermission).toHaveBeenCalledTimes(1)
  })

  it("is not an admin when the server says no", async () => {
    mockSession({ data: buildSession({ role: "user" }) })
    hasPermission.mockResolvedValue({ data: { success: false }, error: null } as never)

    const { result } = renderHook(() => useIsAdmin(), { wrapper: createQueryWrapper() })

    await waitFor(() => expect(result.current).toEqual({ isAdmin: false, isPending: false }))
  })
})
