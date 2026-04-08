export const STRIPE_PLANS = [
  {
    name: "basic",
    limits: {
      projects: 5,
      storage: 10,
    },
  },
  {
    name: "pro",
    limits: {
      projects: 20,
      storage: 50,
    },
  },
] as const

export const PLAN_TO_PRICE: Record<string, number> = {
  basic: 19,
  pro: 49,
}
