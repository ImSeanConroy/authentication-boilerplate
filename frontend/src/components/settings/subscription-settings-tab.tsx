"use client"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { authClient } from "@/lib/auth/auth-client"
import { useEffect, useState } from "react"
import { type Subscription } from "@better-auth/stripe"
import { toast } from "sonner"
import { PLAN_TO_PRICE, STRIPE_PLANS } from "@/lib/auth/stripe"
import BetterAuthButton from "../general/better-auth-button"

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

export default function SubscriptionsTab() {
  const { data: session } = authClient.useSession()
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!session?.user.id) return
    let isMounted = true
    const fetchSubscriptions = async () => {
      setLoading(true)
      setError(null)
      const result = await authClient.subscription.list({
        query: { referenceId: session.user.id },
      })
      if (!isMounted) return
      if (result.error) {
        setSubscriptions([])
        setError("Failed to load subscriptions")
        toast.error("Failed to load subscriptions")
      } else {
        setSubscriptions(result.data)
      }
      setLoading(false)
    }
    fetchSubscriptions()
    return () => {
      isMounted = false
    }
  }, [session?.user.id])

  const visibleSubscriptions = session?.user.id ? subscriptions : []
  const activeSubscription = visibleSubscriptions.find(
    (sub) => sub.status === "active" || sub.status === "trialing"
  )
  const activePlan = STRIPE_PLANS.find(
    (plan) => plan.name === activeSubscription?.plan
  )

  async function handleBillingPortal() {
    if (!session?.user.id) {
      return { error: { message: "Not authenticated" } }
    }
    setLoading(true)
    const res = await authClient.subscription.billingPortal({
      returnUrl: window.location.href,
    })
    setLoading(false)
    if (!res.error) {
      window.location.href = res.data.url
    }
    return res
  }

  async function handleCancelSubscription(
    planName?: string
  ): Promise<{ error: { message?: string } | null }> {
    const subscriptionToCancel = planName
      ? subscriptions.find(
          (sub) =>
            sub.plan === planName &&
            (sub.status === "active" || sub.status === "trialing")
        )
      : activeSubscription
    if (!subscriptionToCancel || !session?.user.id)
      return { error: { message: "No active subscription" } }
    setLoading(true)
    const res = await authClient.subscription.cancel({
      subscriptionId: subscriptionToCancel.stripeSubscriptionId,
      returnUrl: window.location.href,
    })
    setLoading(false)
    if (res.error) {
      toast.error(res.error.message || "Failed to cancel subscription")
      return { error: res.error }
    } else {
      toast.success("Subscription canceled")
      // Refresh subscriptions
      const result = await authClient.subscription.list({
        query: { referenceId: session.user.id },
      })
      setSubscriptions(result.data || [])
      return { error: null }
    }
  }

  async function handleSubscriptionChange(
    plan: string
  ): Promise<{ error: { message?: string } | null }> {
    if (!session?.user.id) return { error: { message: "Not authenticated" } }
    setLoading(true)
    const res = await authClient.subscription.upgrade({
      plan,
      subscriptionId: activeSubscription?.stripeSubscriptionId,
      returnUrl: window.location.href,
      successUrl: window.location.href,
      cancelUrl: window.location.href,
    })
    setLoading(false)
    if (res.error) {
      toast.error(res.error.message || "Failed to change plan")
      return { error: res.error }
    } else {
      toast.success("Plan change initiated")
      // Refresh subscriptions
      const result = await authClient.subscription.list({
        query: { referenceId: session.user.id },
      })
      setSubscriptions(result.data || [])
      return { error: null }
    }
  }

  async function handleRestoreSubscription(): Promise<{
    error: { message?: string } | null
  }> {
    if (!session?.user.id || !activeSubscription?.stripeSubscriptionId) {
      return { error: { message: "No subscription to restore" } }
    }
    setLoading(true)
    const res = await authClient.subscription.restore({
      subscriptionId: activeSubscription.stripeSubscriptionId,
    })
    setLoading(false)
    if (res.error) {
      toast.error(res.error.message || "Failed to restart subscription")
      return { error: res.error }
    } else {
      toast.success("Subscription restart initiated")
      // Refresh subscriptions
      const result = await authClient.subscription.list({
        query: { referenceId: session.user.id },
      })
      setSubscriptions(result.data || [])
      return { error: null }
    }
  }

  // Example plan features, replace with real features if available
  const PLAN_FEATURES = [
    { key: "projects", label: "Projects" },
    { key: "users", label: "Users" },
    { key: "storage", label: "Storage" },
  ]

  return (
    <div className="space-y-4">
      {loading && (
        <div className="py-4 text-center text-muted-foreground">
          Loading subscription info…
        </div>
      )}
      {error && (
        <div className="py-4 text-center text-destructive">{error}</div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Current subscription</CardTitle>
          <CardDescription>
            {activeSubscription && activePlan
              ? `You are currently on the ${activeSubscription.plan} plan.`
              : "You do not have an active subscription."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between gap-3 rounded-md border p-3">
            <div className="flex flex-col gap-1">
              <span className="text-md font-medium capitalize">
                {activeSubscription?.plan
                  ? `${activeSubscription.plan} Plan`
                  : "No Plan"}
              </span>
              <span className="text-xs text-muted-foreground">
                Started:{" "}
                {activeSubscription?.periodStart
                  ? new Date(
                      activeSubscription.periodStart
                    ).toLocaleDateString()
                  : "-"}
                {activeSubscription?.periodEnd && (
                  <>
                    <span className="mx-2">|</span>
                    <span>
                      {activeSubscription.cancelAtPeriodEnd ||
                      activeSubscription.cancelAt
                        ? "Ends on "
                        : "Renews on "}
                      {new Date(
                        activeSubscription.periodEnd
                      ).toLocaleDateString()}
                    </span>
                  </>
                )}
              </span>
            </div>
            <div className="mt-2 flex gap-2 md:mt-0">
              <BetterAuthButton
                variant="default"
                action={handleBillingPortal}
                disabled={loading}
                successMessage="Opening billing portal."
              >
                Manage Billing
              </BetterAuthButton>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Available plans</CardTitle>
          <CardDescription>
            Select the plan that best fits your needs.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {STRIPE_PLANS.map((plan, idx) => {
              const isCurrent = activeSubscription?.plan === plan.name
              let planActionLabel = "Change Plan"
              if (activeSubscription && !isCurrent) {
                const currentIdx = STRIPE_PLANS.findIndex(
                  (p) => p.name === activeSubscription.plan
                )
                if (currentIdx !== -1) {
                  if (idx > currentIdx) planActionLabel = "Upgrade Plan"
                  else if (idx < currentIdx) planActionLabel = "Downgrade Plan"
                }
              }
              return (
                <Card
                  key={plan.name}
                  className={`relative rounded-md border-none`}
                  size="sm"
                >
                  <CardHeader>
                    <div className="flex flex-col gap-1">
                      <div className="flex flex-row items-center justify-between">
                        <CardTitle className="text-base capitalize">
                          {plan.name}
                        </CardTitle>
                        {isCurrent && (
                          <Badge className="ml-2" variant="default">
                            Current Plan
                          </Badge>
                        )}
                      </div>
                      <div className="text-xl font-semibold">
                        {currencyFormatter.format(PLAN_TO_PRICE[plan.name])}
                        <span className="pl-1 text-xs font-medium text-muted-foreground">
                          / month
                        </span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="mb-4 space-y-1 text-sm text-muted-foreground">
                      {PLAN_FEATURES.map((feature) => (
                        <li key={feature.key}>
                          <span className="text-xs text-muted-foreground">
                            {feature.label}:
                          </span>{" "}
                          {feature.key in plan.limits
                            ? plan.limits[
                                feature.key as keyof typeof plan.limits
                              ]
                            : "-"}
                        </li>
                      ))}
                    </ul>
                    {isCurrent ? (
                      <>
                        {activeSubscription &&
                          activePlan &&
                          (activeSubscription.cancelAt ||
                          activeSubscription.cancelAtPeriodEnd ? (
                            <BetterAuthButton
                              variant="default"
                              className="w-full"
                              action={handleRestoreSubscription}
                              successMessage="Subscription restart initiated"
                              disabled={loading}
                            >
                              Restart Subscription
                            </BetterAuthButton>
                          ) : (
                            <BetterAuthButton
                              variant="destructive"
                              className="w-full"
                              action={() =>
                                handleCancelSubscription(
                                  activeSubscription.plan
                                )
                              }
                              successMessage="Subscription cancellation initiated"
                              disabled={
                                !!activeSubscription.cancelAt || loading
                              }
                            >
                              Cancel Subscription
                            </BetterAuthButton>
                          ))}
                      </>
                    ) : (
                      <BetterAuthButton
                        action={() => handleSubscriptionChange(plan.name)}
                        className="w-full"
                        variant="default"
                        successMessage={
                          activeSubscription == null
                            ? "Subscription started."
                            : planActionLabel + " initiated."
                        }
                      >
                        {activeSubscription == null
                          ? "Subscribe"
                          : planActionLabel}
                      </BetterAuthButton>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
