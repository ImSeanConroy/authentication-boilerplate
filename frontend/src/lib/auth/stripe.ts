export const STRIPE_PLANS = [
  {
    name: "basic",
    limits: {
      projects: 5,
      storage: 10,
      tasks: 10,
    },
  },
  {
    name: "pro",
    limits: {
      projects: 20,
      storage: 50,
      tasks: -1,
    },
  },
] as const

export const FREE_PLAN_TASK_LIMIT = 5

export const PLAN_TO_PRICE: Record<string, number> = {
  basic: 19,
  pro: 49,
}
