import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { type Subscription } from "@better-auth/stripe"
import { STRIPE_PLANS } from "@/lib/auth/stripe"
import PlanCard from "./plan-card"

interface AvailablePlansCardProps {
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

export default function AvailablePlansCard({
  activeSubscription,
  hasActivePlan,
  onSubscriptionChange,
  onCancelSubscription,
  onRestoreSubscription,
}: AvailablePlansCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Available plans</CardTitle>
        <CardDescription>
          Select the plan that best fits your needs.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 md:grid-cols-2">
          {STRIPE_PLANS.map((plan, idx) => (
            <PlanCard
              key={plan.name}
              plan={plan}
              planIndex={idx}
              activeSubscription={activeSubscription}
              hasActivePlan={hasActivePlan}
              onSubscriptionChange={onSubscriptionChange}
              onCancelSubscription={onCancelSubscription}
              onRestoreSubscription={onRestoreSubscription}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
