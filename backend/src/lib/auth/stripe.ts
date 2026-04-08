import { StripePlan } from "@better-auth/stripe";
import { config } from "../../common/config/app.config.js";

export const STRIPE_PLANS = [
  {
    name: "basic",
    priceId: config.STRIPE_BASIC_PRICE_ID!,
    limits: {
      projects: 5,
      storage: 10,
    },
  },
  {
    name: "pro",
    priceId: config.STRIPE_PRO_PRICE_ID!,
    limits: {
      projects: 20,
      storage: 50,
    }
  },
] as const satisfies StripePlan[];

export const PLAN_TO_PRICE: Record<string, number> = {
  basic: 19,
  pro: 49,
};
