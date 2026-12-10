import { useCallback } from "react"
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { authClient } from "@/lib/auth/auth-client"
import { unwrapAuth } from "@/lib/api-client"
import { getUserRole, type AdminUser, type UserRole } from "@/lib/auth/admin"
import { adminUserKeys, type AdminUserListParams } from "@/lib/query-client"

export const ADMIN_USERS_PAGE_SIZE = 10

export type AdminSession = {
  id: string
  token: string
  createdAt: Date | string
  expiresAt: Date | string
  ipAddress?: string | null
  userAgent?: string | null
  impersonatedBy?: string | null
}

export const useAdminUsers = (params: AdminUserListParams) =>
  useQuery({
    queryKey: adminUserKeys.list(params),
    queryFn: async () => {
      const data = unwrapAuth(
        await authClient.admin.listUsers({
          query: {
            limit: ADMIN_USERS_PAGE_SIZE,
            offset: params.page * ADMIN_USERS_PAGE_SIZE,
            sortBy: "createdAt",
            sortDirection: "desc",
            ...(params.search
              ? {
                  searchValue: params.search,
                  searchField: params.searchField,
                  searchOperator: "contains" as const,
                }
              : {}),
          },
        }),
        "Failed to load users"
      )
      return {
        users: (data?.users ?? []) as AdminUser[],
        total: data?.total ?? 0,
      }
    },
    placeholderData: keepPreviousData,
    meta: { errorMessage: "Failed to load users" },
  })

export const useAdminUserSessions = (userId: string | undefined) =>
  useQuery({
    queryKey: adminUserKeys.sessions(userId ?? ""),
    queryFn: async () => {
      const data = unwrapAuth(
        await authClient.admin.listUserSessions({ userId: userId! }),
        "Failed to load sessions"
      )
      return (data?.sessions ?? []) as AdminSession[]
    },
    enabled: !!userId,
    staleTime: 0,
    meta: { errorMessage: "Failed to load sessions" },
  })

export const useInvalidateAdminUsers = () => {
  const queryClient = useQueryClient()
  return useCallback(
    () => queryClient.invalidateQueries({ queryKey: adminUserKeys.all }),
    [queryClient]
  )
}

const useAdminUserMutation = <TVariables,>(
  mutationFn: (variables: TVariables) => Promise<unknown>,
  successMessage: string
) => {
  const invalidateUsers = useInvalidateAdminUsers()
  return useMutation({
    mutationFn,
    meta: { successMessage },
    onSuccess: () => {
      void invalidateUsers()
    },
  })
}

export type CreateUserInput = {
  name: string
  email: string
  password: string
  role: UserRole
  emailVerified: boolean
}

export const useCreateUser = () =>
  useAdminUserMutation(
    async ({ emailVerified, ...input }: CreateUserInput) =>
      unwrapAuth(
        await authClient.admin.createUser({ ...input, data: { emailVerified } }),
        "Failed to create user"
      ),
    "User created"
  )

export const useUpdateUser = () =>
  useAdminUserMutation(
    async ({ user, name, role }: { user: AdminUser; name: string; role: UserRole }) => {
      if (name !== user.name) {
        unwrapAuth(
          await authClient.admin.updateUser({ userId: user.id, data: { name } }),
          "Failed to update user"
        )
      }
      if (role !== getUserRole(user.role)) {
        unwrapAuth(
          await authClient.admin.setRole({ userId: user.id, role }),
          "Failed to update role"
        )
      }
    },
    "User updated"
  )

export const useBanUser = () =>
  useAdminUserMutation(
    async ({
      userId,
      reason,
      expiresInSeconds,
    }: {
      userId: string
      reason?: string
      expiresInSeconds?: number
    }) =>
      unwrapAuth(
        await authClient.admin.banUser({
          userId,
          banReason: reason,
          banExpiresIn: expiresInSeconds,
        }),
        "Failed to ban user"
      ),
    "User banned"
  )

export const useUnbanUser = () =>
  useAdminUserMutation(
    async (userId: string) =>
      unwrapAuth(await authClient.admin.unbanUser({ userId }), "Failed to unban user"),
    "User unbanned"
  )

export const useDeleteUser = () =>
  useAdminUserMutation(
    async (userId: string) =>
      unwrapAuth(await authClient.admin.removeUser({ userId }), "Failed to delete user"),
    "User deleted"
  )

export const useRevokeUserSession = () =>
  useAdminUserMutation(
    async (sessionToken: string) =>
      unwrapAuth(
        await authClient.admin.revokeUserSession({ sessionToken }),
        "Failed to revoke session"
      ),
    "Session revoked"
  )

export const useRevokeAllUserSessions = () =>
  useAdminUserMutation(
    async (userId: string) =>
      unwrapAuth(
        await authClient.admin.revokeUserSessions({ userId }),
        "Failed to revoke sessions"
      ),
    "All sessions revoked"
  )
