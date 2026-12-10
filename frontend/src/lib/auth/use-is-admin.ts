import { useQuery } from "@tanstack/react-query"
import { authClient } from "@/lib/auth/auth-client"
import { isAdminUser } from "@/lib/auth/admin"
import { adminAccessKeys } from "@/lib/query-client"

/**
 * Whether the signed-in user can use the admin area. Users with the "admin"
 * role are admins straight away; anyone else (e.g. listed in ADMIN_USER_IDS)
 * is checked with the server once and cached, since both the sidebar and the
 * admin route ask.
 */
export const useIsAdmin = () => {
  const { data: session, isPending: sessionPending } = authClient.useSession()
  const userId = session?.user?.id
  const hasAdminRole = isAdminUser(session?.user)

  const permission = useQuery({
    queryKey: adminAccessKeys.check(userId ?? ""),
    queryFn: async () => {
      const { data } = await authClient.admin.hasPermission({
        permissions: { user: ["list"] },
      })
      return !!data?.success
    },
    enabled: !!userId && !hasAdminRole,
    staleTime: 5 * 60_000,
    retry: false,
  })

  if (sessionPending) return { isAdmin: false, isPending: true }
  if (!userId) return { isAdmin: false, isPending: false }
  if (hasAdminRole) return { isAdmin: true, isPending: false }
  if (permission.isPending) return { isAdmin: false, isPending: true }
  return { isAdmin: permission.data === true, isPending: false }
}
