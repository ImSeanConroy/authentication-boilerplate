import { useCallback } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { authClient } from "@/lib/auth/auth-client"
import { unwrapAuth } from "@/lib/api-client"
import { sessionKeys } from "@/lib/query-client"

export const useSessions = () => {
  const { data: session } = authClient.useSession()
  const userId = session?.user?.id

  return useQuery({
    queryKey: sessionKeys.list(userId ?? ""),
    queryFn: async () =>
      unwrapAuth(await authClient.listSessions(), "Failed to load sessions") ?? [],
    enabled: !!userId,
    meta: { errorMessage: "Failed to load sessions" },
  })
}

export const useInvalidateSessions = () => {
  const queryClient = useQueryClient()
  return useCallback(
    () => queryClient.invalidateQueries({ queryKey: sessionKeys.all }),
    [queryClient]
  )
}
