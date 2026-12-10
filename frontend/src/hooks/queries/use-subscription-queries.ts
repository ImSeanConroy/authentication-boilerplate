import { useCallback } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { authClient } from "@/lib/auth/auth-client"
import { unwrapAuth } from "@/lib/api-client"
import { subscriptionKeys } from "@/lib/query-client"
import { FREE_PLAN_TASK_LIMIT, STRIPE_PLANS } from "@/lib/auth/stripe"

export const useSubscriptions = () => {
  const { data: session } = authClient.useSession()
  const userId = session?.user?.id

  return useQuery({
    queryKey: subscriptionKeys.list(userId ?? ""),
    queryFn: async () =>
      unwrapAuth(
        await authClient.subscription.list({ query: { referenceId: userId } }),
        "Failed to load subscriptions"
      ) ?? [],
    enabled: !!userId,
  })
}

type SubscriptionList = NonNullable<ReturnType<typeof useSubscriptions>["data"]>

const isActive = (sub: SubscriptionList[number]) =>
  sub.status === "active" || sub.status === "trialing"

export const useActiveSubscription = () => {
  const query = useSubscriptions()
  const activeSubscription = query.data?.find(isActive)
  const plan = STRIPE_PLANS.find((p) => p.name === activeSubscription?.plan)
  return { ...query, activeSubscription, plan }
}

export const useTaskLimit = () => {
  const { plan } = useActiveSubscription()
  return plan ? plan.limits.tasks : FREE_PLAN_TASK_LIMIT
}

export const useInvalidateSubscriptions = () => {
  const queryClient = useQueryClient()
  return useCallback(
    () => queryClient.invalidateQueries({ queryKey: subscriptionKeys.all }),
    [queryClient]
  )
}
