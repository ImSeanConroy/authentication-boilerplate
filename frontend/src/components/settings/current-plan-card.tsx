import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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

export default function CurrentPlanCard({
  activeSubscription,
  hasActivePlan,
  onBillingPortal,
}: CurrentPlanCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-1">
            <CardTitle className="text-base">Current plan</CardTitle>
            <CardDescription>
              {activeSubscription && hasActivePlan
                ? `You are on the ${activeSubscription.plan} plan.`
                : "You do not have an active subscription."}
            </CardDescription>
          </div>
          {activeSubscription && (
            <Badge variant={statusLabel(activeSubscription.status).variant}>
              {statusLabel(activeSubscription.status).text}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {activeSubscription && hasActivePlan ? (
          <div className="space-y-3">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-lg font-semibold capitalize">
                  {activeSubscription.plan} Plan
                </span>
                <span className="ml-2 text-sm text-muted-foreground">
                  {currencyFormatter.format(
                    PLAN_TO_PRICE[activeSubscription.plan]
                  )}
                  /month
                </span>
              </div>
            </div>

            <Separator />

            <div className="flex flex-col gap-1 text-xs text-muted-foreground sm:flex-row sm:gap-4">
              <span>
                Started{" "}
                {activeSubscription.periodStart
                  ? new Date(
                      activeSubscription.periodStart
                    ).toLocaleDateString()
                  : "-"}
              </span>
              {activeSubscription.periodEnd && (
                <span>
                  {activeSubscription.cancelAtPeriodEnd ||
                  activeSubscription.cancelAt
                    ? "Ends "
                    : "Renews "}
                  {new Date(
                    activeSubscription.periodEnd
                  ).toLocaleDateString()}
                </span>
              )}
            </div>

            <BetterAuthButton
              variant="outline"
              size="sm"
              className="w-full"
              action={onBillingPortal}
              successMessage="Opening billing portal."
            >
              Manage Billing
            </BetterAuthButton>
          </div>
        ) : (
          <div className="rounded-md border border-dashed p-4 text-center text-sm text-muted-foreground">
            Choose a plan below to get started.
          </div>
        )}
      </CardContent>
    </Card>
  )
}
