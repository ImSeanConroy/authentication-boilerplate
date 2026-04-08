export const STRIPE_PLANS = [
  {
    name: "basic",
    limits: {
      projects: 10,
    },
  },
  {
    name: "pro",
    limits: {
      projects: 50,
    },
  },
] as const

export const PLAN_TO_PRICE: Record<string, number> = {
  basic: 19,
  pro: 49,
}
