export type PlanId = "basic" | "standard" | "premium";
export type BillingPeriod = "monthly" | "yearly";

export interface Plan {
  id: PlanId;
  name: string;
  description: string;
  price: Record<BillingPeriod, number>;
}

export const plans: Plan[] = [
  {
    id: "basic",
    name: "Basic Plan",
    description:
      "Enjoy an extensive library of movies and shows, featuring a range of content, including recently released titles.",
    price: { monthly: 9.99, yearly: 99.9 },
  },
  {
    id: "standard",
    name: "Standard Plan",
    description:
      "Access to a wider selection of movies and shows, including most new releases and exclusive content",
    price: { monthly: 12.99, yearly: 129.9 },
  },
  {
    id: "premium",
    name: "Premium Plan",
    description:
      "Access to the widest selection of movies and shows, including all new releases and Offline Viewing",
    price: { monthly: 14.99, yearly: 149.9 },
  },
];
