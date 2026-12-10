import { act, renderHook } from "@testing-library/react"
import { toast } from "sonner"
import { describe, expect, it, vi } from "vitest"
import { useDeleteUser, useUpdateUser } from "@/hooks/queries/use-admin-queries"
import { authClient } from "@/lib/auth/auth-client"
import type { AdminUser } from "@/lib/auth/admin"
import { adminUserKeys, queryClient } from "@/lib/query-client"
import { createQueryWrapper } from "@/test/utils"

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }))
vi.mock("@/lib/auth/auth-client", () => ({
  authClient: {
    admin: { updateUser: vi.fn(), setRole: vi.fn(), removeUser: vi.fn() },
  },
}))

const admin = vi.mocked(authClient.admin)
const ok = { data: {}, error: null } as never
const user = { id: "u1", name: "Ada", email: "ada@example.com", role: "user" } as AdminUser

const wrapper = createQueryWrapper(queryClient)

describe("useUpdateUser", () => {
  it("only sends the fields that changed", async () => {
    admin.updateUser.mockResolvedValue(ok)
    const { result } = renderHook(() => useUpdateUser(), { wrapper })

    await act(() => result.current.mutateAsync({ user, name: "Ada L", role: "user" }))

    expect(admin.updateUser).toHaveBeenCalledWith({ userId: "u1", data: { name: "Ada L" } })
    expect(admin.setRole).not.toHaveBeenCalled()
    expect(toast.success).toHaveBeenCalledWith("User updated")
  })

  it("changes the role when it differs", async () => {
    admin.setRole.mockResolvedValue(ok)
    const { result } = renderHook(() => useUpdateUser(), { wrapper })

    await act(() => result.current.mutateAsync({ user, name: "Ada", role: "admin" }))

    expect(admin.updateUser).not.toHaveBeenCalled()
    expect(admin.setRole).toHaveBeenCalledWith({ userId: "u1", role: "admin" })
  })

  it("toasts Better Auth's error and rejects", async () => {
    admin.updateUser.mockResolvedValue({ data: null, error: { message: "Forbidden" } } as never)
    const { result } = renderHook(() => useUpdateUser(), { wrapper })

    await act(() =>
      expect(result.current.mutateAsync({ user, name: "x", role: "user" })).rejects.toThrow("Forbidden")
    )
    expect(toast.error).toHaveBeenCalledWith("Forbidden")
  })
})

describe("useDeleteUser", () => {
  it("refreshes the admin user queries", async () => {
    admin.removeUser.mockResolvedValue(ok)
    const invalidate = vi.spyOn(queryClient, "invalidateQueries")
    const { result } = renderHook(() => useDeleteUser(), { wrapper })

    await act(() => result.current.mutateAsync("u1"))

    expect(admin.removeUser).toHaveBeenCalledWith({ userId: "u1" })
    expect(invalidate).toHaveBeenCalledWith({ queryKey: adminUserKeys.all })
  })
})
