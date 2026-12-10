import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { authClient } from "@/lib/auth/auth-client"
import { unwrapAuth } from "@/lib/api-client"
import { accountKeys } from "@/lib/query-client"

const useAccountListKey = () => {
  const { data: session } = authClient.useSession()
  const userId = session?.user?.id
  return { userId, queryKey: accountKeys.list(userId ?? "") }
}

export const useLinkedAccounts = () => {
  const { userId, queryKey } = useAccountListKey()

  return useQuery({
    queryKey,
    queryFn: async () =>
      unwrapAuth(await authClient.listAccounts(), "Failed to load linked accounts") ?? [],
    enabled: !!userId,
    meta: { errorMessage: "Failed to load linked accounts" },
  })
}

export const useUnlinkAccount = () => {
  const queryClient = useQueryClient()
  const { queryKey } = useAccountListKey()

  return useMutation({
    mutationFn: async ({ providerId, accountId }: { providerId: string; accountId: string }) =>
      unwrapAuth(
        await authClient.unlinkAccount({ providerId, accountId }),
        "Failed to unlink account"
      ),
    meta: { successMessage: "Account unlinked" },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  })
}
