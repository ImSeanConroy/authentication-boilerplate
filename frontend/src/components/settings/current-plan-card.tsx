import { Separator } from "@/components/ui/separator"
import { type Subscription } from "@better-auth/stripe"
import BetterAuthButton from "../general/better-auth-button"
import UsageIndicators from "./usage-indicators"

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
          <div className="flex flex-row gap-1 text-xs text-muted-foreground sm:gap-4">
            <span>
              Started:{" "}
              {activeSubscription.periodStart
                ? new Date(activeSubscription.periodStart).toLocaleDateString()
                : "-"}
            </span>
            {activeSubscription.periodEnd && (
              <span>
                {activeSubscription.cancelAtPeriodEnd ||
                activeSubscription.cancelAt
                  ? "Ends: "
                  : "Renews: "}
                {new Date(activeSubscription.periodEnd).toLocaleDateString()}
              </span>
            )}
          </div>

          <Separator />

          <UsageIndicators />

          <Separator />

          <BetterAuthButton
            size="sm"
            action={onBillingPortal}
            successMessage="Opening billing portal."
            className="w-full"
          >
            Manage Billing
          </BetterAuthButton>
        </div>
      ) : (
        <div className="rounded-md border border-muted-foreground/40 p-6 text-center text-sm text-muted-foreground">
          You don&apos;t have an active subscription. Choose a plan below to get
          started.
        </div>
      )}
    </>
  )
}

export default CurrentPlanCard
