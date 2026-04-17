import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { type Subscription } from "@better-auth/stripe"
import { PLAN_TO_PRICE } from "@/lib/auth/stripe"
import BetterAuthButton from "../general/better-auth-button"

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

function statusLabel(status: string) {
  switch (status) {
    case "active":
      return { text: "Active", variant: "default" as const }
    case "trialing":
      return { text: "Trial", variant: "secondary" as const }
    case "canceled":
      return { text: "Canceled", variant: "destructive" as const }
    default:
      return { text: status, variant: "secondary" as const }
  }
}

interface CurrentPlanCardProps {
  activeSubscription: Subscription | undefined
  hasActivePlan: boolean
  onBillingPortal: () => Promise<{ error: { message?: string } | null }>
}

const CurrentPlanCard = ({
  activeSubscription,
  hasActivePlan,
  onBillingPortal,
}: CurrentPlanCardProps) => {
  return (
    <>
      {activeSubscription && hasActivePlan ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="text-base font-semibold capitalize">
                {activeSubscription.plan} Plan
              </span>
              <span className="ml-2 text-sm text-muted-foreground">
                {currencyFormatter.format(
                  PLAN_TO_PRICE[activeSubscription.plan]
                )}
                /month
              </span>
            </div>
            <Badge variant={statusLabel(activeSubscription.status).variant}>
              {statusLabel(activeSubscription.status).text}
            </Badge>
          </div>

          <Separator />

          <div className="flex flex-col gap-1 text-xs text-muted-foreground sm:flex-row sm:gap-4">
            <span>
              Started{" "}
              {activeSubscription.periodStart
                ? new Date(activeSubscription.periodStart).toLocaleDateString()
                : "-"}
            </span>
            {activeSubscription.periodEnd && (
              <span>
                {activeSubscription.cancelAtPeriodEnd ||
                activeSubscription.cancelAt
                  ? "Ends "
                  : "Renews "}
                {new Date(activeSubscription.periodEnd).toLocaleDateString()}
              </span>
            )}
          </div>

          <BetterAuthButton
            size="sm"
            action={onBillingPortal}
            successMessage="Opening billing portal."
          >
            Manage Billing
          </BetterAuthButton>
        </div>
      ) : (
        <div className="rounded-md border border-accent-foreground/40 p-6 text-center text-sm text-muted-foreground">
          You don&apos;t have an active subscription. Choose a plan below to get
          started.
        </div>
      )}
    </>
  )
}

export default CurrentPlanCard