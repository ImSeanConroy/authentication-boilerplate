import { Badge } from "@/components/ui/badge"
import { type Subscription } from "@better-auth/stripe"
import { PLAN_TO_PRICE, STRIPE_PLANS } from "@/lib/auth/stripe"
import { Check } from "lucide-react"
import BetterAuthButton from "../general/better-auth-button"

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

const PLAN_FEATURES: Record<string, string[]> = {
  basic: [
    `${STRIPE_PLANS[0].limits.tasks} tasks`,
    `${STRIPE_PLANS[0].limits.projects} projects`,
    `${STRIPE_PLANS[0].limits.storage} GB storage`,
    "Email support",
  ],
  pro: [
    "Unlimited tasks",
    `${STRIPE_PLANS[1].limits.projects} projects`,
    `${STRIPE_PLANS[1].limits.storage} GB storage`,
    "Priority support",
  ],
}

interface PlanCardProps {
  plan: (typeof STRIPE_PLANS)[number]
  planIndex: number
  activeSubscription: Subscription | undefined
  hasActivePlan: boolean
  onSubscriptionChange: (
    plan: string
  ) => Promise<{ error: { message?: string } | null }>
  onCancelSubscription: (
    planName: string
  ) => Promise<{ error: { message?: string } | null }>
  onRestoreSubscription: () => Promise<{
    error: { message?: string } | null
  }>
}

export default function PlanCard({
  plan,
  planIndex,
  activeSubscription,
  hasActivePlan,
  onSubscriptionChange,
  onCancelSubscription,
  onRestoreSubscription,
}: PlanCardProps) {
  const isCurrent = activeSubscription?.plan === plan.name
  const features = PLAN_FEATURES[plan.name] ?? []

  let planActionLabel = "Change Plan"
  if (activeSubscription && !isCurrent) {
    const currentIdx = STRIPE_PLANS.findIndex(
      (p) => p.name === activeSubscription.plan
    )
    if (currentIdx !== -1) {
      if (planIndex > currentIdx) planActionLabel = "Upgrade"
      else if (planIndex < currentIdx) planActionLabel = "Downgrade"
    }
  }

  return (
    <div
      className={`relative flex flex-col rounded-lg border border-muted-foreground/40 p-4 ${
        isCurrent && "border-primary/20 bg-primary/5"
      }`}
    >
      <div className="mb-1 flex items-center justify-between">
        <span className="text-sm font-medium capitalize">{plan.name}</span>
        {isCurrent && (
          <Badge variant="default" className="text-xs">
            Current
          </Badge>
        )}
      </div>

      <div className="mb-4">
        <span className="text-2xl font-bold">
          {currencyFormatter.format(PLAN_TO_PRICE[plan.name])}
        </span>
        <span className="text-sm text-muted-foreground">/month</span>
      </div>

      <ul className="mb-4 flex-1 space-y-2">
        {features.map((feature) => (
          <li
            key={feature}
            className="flex items-center gap-2 text-sm text-muted-foreground"
          >
            <Check className="size-3.5 shrink-0 text-primary" />
            {feature}
          </li>
        ))}
      </ul>

      {isCurrent ? (
        activeSubscription &&
        hasActivePlan &&
        (activeSubscription.cancelAt ||
        activeSubscription.cancelAtPeriodEnd ? (
          <BetterAuthButton
            variant="default"
            size="sm"
            className="w-full"
            action={onRestoreSubscription}
            successMessage="Subscription restart initiated"
          >
            Restart Subscription
          </BetterAuthButton>
        ) : (
          <BetterAuthButton
            variant="destructive"
            size="sm"
            className="w-full"
            action={() => onCancelSubscription(activeSubscription.plan)}
            successMessage="Subscription cancellation initiated"
            disabled={!!activeSubscription.cancelAt}
          >
            Cancel Subscription
          </BetterAuthButton>
        ))
      ) : (
        <BetterAuthButton
          action={() => onSubscriptionChange(plan.name)}
          className="w-full"
          size="sm"
            variant="default"
          successMessage={
            activeSubscription == null
              ? "Subscription started."
              : planActionLabel + " initiated."
          }
        >
          {activeSubscription == null ? "Subscribe" : planActionLabel}
        </BetterAuthButton>
      )}
    </div>
  )
}
