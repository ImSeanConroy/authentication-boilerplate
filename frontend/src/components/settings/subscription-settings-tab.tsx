"use client"

import { authClient } from "@/lib/auth/auth-client"
import { useCallback, useEffect, useState } from "react"
import { type Subscription } from "@better-auth/stripe"
import { toast } from "sonner"
import { STRIPE_PLANS } from "@/lib/auth/stripe"
import CurrentPlanCard from "./current-plan-card"
import AvailablePlansCard from "./available-plans-card"
import LoadingSettings from "./loading-settings"

export default function SubscriptionsTab() {
  const { data: session } = authClient.useSession()
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [initialLoading, setInitialLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const userId = session?.user.id

  const refreshSubscriptions = useCallback(async () => {
    if (!userId) return
    const result = await authClient.subscription.list({
      query: { referenceId: userId },
    })
    if (result.error) {
      setSubscriptions([])
      toast.error("Failed to refresh subscriptions")
    } else {
      setSubscriptions(result.data)
    }
  }, [userId])

  useEffect(() => {
    if (!userId) return
    let isMounted = true
    const fetchSubscriptions = async () => {
      setInitialLoading(true)
      setError(null)
      const result = await authClient.subscription.list({
        query: { referenceId: userId },
      })
      if (!isMounted) return
      if (result.error) {
        setSubscriptions([])
        setError("Failed to load subscriptions")
        toast.error("Failed to load subscriptions")
      } else {
        setSubscriptions(result.data)
      }
      setInitialLoading(false)
    }
    fetchSubscriptions()
    return () => {
      isMounted = false
    }
  }, [userId])

  const visibleSubscriptions = userId ? subscriptions : []
  const activeSubscription = visibleSubscriptions.find(
    (sub) => sub.status === "active" || sub.status === "trialing"
  )
  const hasActivePlan = STRIPE_PLANS.some(
    (plan) => plan.name === activeSubscription?.plan
  )

  async function handleBillingPortal() {
    if (!userId) {
      return { error: { message: "Not authenticated" } }
    }
    const res = await authClient.subscription.billingPortal({
      returnUrl: window.location.href,
    })
    if (!res.error) {
      window.location.href = res.data.url
    }
    return res
  }

  async function handleCancelSubscription(
    planName: string
  ): Promise<{ error: { message?: string } | null }> {
    const subscriptionToCancel = subscriptions.find(
      (sub) =>
        sub.plan === planName &&
        (sub.status === "active" || sub.status === "trialing")
    )
    if (!subscriptionToCancel || !userId)
      return { error: { message: "No active subscription" } }
    const res = await authClient.subscription.cancel({
      subscriptionId: subscriptionToCancel.stripeSubscriptionId,
      returnUrl: window.location.href,
    })
    if (res.error) {
      toast.error(res.error.message || "Failed to cancel subscription")
      return { error: res.error }
    }
    toast.success("Subscription canceled")
    await refreshSubscriptions()
    return { error: null }
  }

  async function handleSubscriptionChange(
    plan: string
  ): Promise<{ error: { message?: string } | null }> {
    if (!userId) return { error: { message: "Not authenticated" } }
    const res = await authClient.subscription.upgrade({
      plan,
      subscriptionId: activeSubscription?.stripeSubscriptionId,
      returnUrl: window.location.href,
      successUrl: window.location.href,
      cancelUrl: window.location.href,
    })
    if (res.error) {
      toast.error(res.error.message || "Failed to change plan")
      return { error: res.error }
    }
    toast.success("Plan change initiated")
    await refreshSubscriptions()
    return { error: null }
  }

  async function handleRestoreSubscription(): Promise<{
    error: { message?: string } | null
  }> {
    if (!userId || !activeSubscription?.stripeSubscriptionId) {
      return { error: { message: "No subscription to restore" } }
    }
    const res = await authClient.subscription.restore({
      subscriptionId: activeSubscription.stripeSubscriptionId,
    })
    if (res.error) {
      toast.error(res.error.message || "Failed to restart subscription")
      return { error: res.error }
    }
    toast.success("Subscription restart initiated")
    await refreshSubscriptions()
    return { error: null }
  }

    if (initialLoading) {
      return <LoadingSettings message="Loading acount information" />
    }

  return (
    <div className="space-y-4">
      {error && (
        <div className="py-4 text-center text-destructive">{error}</div>
      )}

      <CurrentPlanCard
        activeSubscription={activeSubscription}
        hasActivePlan={hasActivePlan}
        onBillingPortal={handleBillingPortal}
      />

      <AvailablePlansCard
        activeSubscription={activeSubscription}
        hasActivePlan={hasActivePlan}
        onSubscriptionChange={handleSubscriptionChange}
        onCancelSubscription={handleCancelSubscription}
        onRestoreSubscription={handleRestoreSubscription}
      />
    </div>
  )
}
