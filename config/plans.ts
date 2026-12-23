export type PlanId = "basic" | "standard" | "premium";
export type BillingPeriod = "monthly" | "yearly";

export interface Plan {
  id: PlanId;
  name: string;
  description: string;
  /** In naira. A year costs ten months. */
  price: Record<BillingPeriod, number>;
  popular?: boolean;
}

export const plans: Plan[] = [
  {
    id: "basic",
    name: "Basic Plan",
    description:
      "Enjoy an extensive library of movies and shows, featuring a range of content, including recently released titles.",
    price: { monthly: 900, yearly: 9000 },
  },
  {
    id: "standard",
    name: "Standard Plan",
    description:
      "Access to a wider selection of movies and shows, including most new releases and exclusive content",
    price: { monthly: 1200, yearly: 12000 },
    popular: true,
  },
  {
    id: "premium",
    name: "Premium Plan",
    description:
      "Access to the widest selection of movies and shows, including all new releases and Offline Viewing",
    price: { monthly: 1499, yearly: 14990 },
  },
];

export interface PlanFeature {
  label: string;
  values: Record<PlanId, string>;
  /** Long text that takes a full line on mobile. */
  wide?: boolean;
}

/** The comparison table, below its price row. */
export const planFeatures: PlanFeature[] = [
  {
    label: "Content",
    wide: true,
    values: {
      basic: "Access to a wide selection of movies and shows, including some new releases",
      standard: "Access to a wider selection of movies and shows, including most new releases and exclusive content",
      premium: "Access to the widest selection of movies and shows, including all new releases and Offline Viewing",
    },
  },
  {
    label: "Devices",
    wide: true,
    values: {
      basic: "Watch on one device at a time",
      standard: "Watch on two devices simultaneously",
      premium: "Watch on four devices simultaneously",
    },
  },
  { label: "Free Trial", values: { basic: "7 Days", standard: "7 Days", premium: "7 Days" } },
  { label: "Cancel Anytime", values: { basic: "Yes", standard: "Yes", premium: "Yes" } },
  { label: "HDR", values: { basic: "No", standard: "Yes", premium: "Yes" } },
  { label: "Dolby Atmos", values: { basic: "No", standard: "Yes", premium: "Yes" } },
  { label: "Ad-Free", values: { basic: "No", standard: "Yes", premium: "Yes" } },
  {
    label: "Offline Viewing",
    values: { basic: "No", standard: "Yes, for select titles", premium: "Yes, for all titles" },
  },
  {
    label: "Family Sharing",
    values: { basic: "No", standard: "Yes, up to 5 family members", premium: "Yes, up to 6 family members" },
  },
];
