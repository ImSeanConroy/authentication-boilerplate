"use client"

import { authClient } from "@/lib/auth/auth-client"
import { useCallback, useEffect, useState } from "react"
import { type Subscription } from "@better-auth/stripe"
import { toast } from "sonner"
import { CreditCard, Sparkles } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { STRIPE_PLANS, PLAN_TO_PRICE } from "@/lib/auth/stripe"
import CurrentPlanCard from "../current-plan-card"
import AvailablePlansCard from "../available-plans-card"
import LoadingSettings from "../loading-settings"
import SettingsHeader from "@/components/settings/settings-header"
import DropdownWrapper from "@/components/settings/dropdown-wrapper"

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
    return <LoadingSettings message="Loading subscription information" />
  }

  const currencyFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  })

  return (
    <>
      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Plan summary card */}
      <SettingsHeader
        title="Current plan"
        description={
          activeSubscription && hasActivePlan
            ? `You are on the ${activeSubscription.plan} plan.`
            : "You don't have an active subscription."
        }
      />
      <div className="flex items-center gap-4 rounded-lg border border-primary/20 bg-primary/5 p-3">
        <div className="rounded-md bg-primary/10 p-2 text-primary">
          {hasActivePlan ? (
            <Sparkles className="size-5" />
          ) : (
            <CreditCard className="size-5" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="text-sm font-medium capitalize">
              {hasActivePlan && activeSubscription
                ? `${activeSubscription.plan} Plan`
                : "Free Plan"}
            </p>
            {activeSubscription && (
              <Badge
                variant={
                  activeSubscription.status === "active"
                    ? "secondary"
                    : "outline"
                }
                className="text-[10px]"
              >
                {activeSubscription.status === "active"
                  ? "Active"
                  : activeSubscription.status}
              </Badge>
            )}
          </div>
          <p className="text-xs text-muted-foreground">
            {hasActivePlan && activeSubscription
              ? `${currencyFormatter.format(PLAN_TO_PRICE[activeSubscription.plan])}/month`
              : "No active subscription"}
          </p>
        </div>
      </div>

      {hasActivePlan && activeSubscription && (
        <div className="space-y-2">
          <DropdownWrapper
            title="Manage your current subscription."
            description="View plan details, usage, and access the billing portal."
            toggleButtonText={{ open: "Hide", closed: "Manage Plan" }}
          >
            <CurrentPlanCard
              activeSubscription={activeSubscription}
              hasActivePlan={hasActivePlan}
              onBillingPortal={handleBillingPortal}
            />
          </DropdownWrapper>
        </div>
      )}

      <SettingsHeader
        title="Available plans"
        description="Select the plan that best fits your needs."
      />
      <div className="space-y-2">
        <DropdownWrapper
          title="Compare and change your plan."
          description="Upgrade, downgrade, or cancel your subscription at any time."
          toggleButtonText={{ open: "Hide", closed: "Change Plan" }}
          isOpen={!hasActivePlan && !activeSubscription}
        >
          <AvailablePlansCard
            activeSubscription={activeSubscription}
            hasActivePlan={hasActivePlan}
            onSubscriptionChange={handleSubscriptionChange}
            onCancelSubscription={handleCancelSubscription}
            onRestoreSubscription={handleRestoreSubscription}
          />
        </DropdownWrapper>
      </div>
    </>
  )
}
