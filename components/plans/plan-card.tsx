"use client";

import { Button } from "@/components/ui/button";
import type { BillingPeriod, Plan } from "@/config/plans";
import { formatPrice } from "@/lib/format";

export type PlanIntent = "trial" | "choose" | "cancel";

interface PlanCardProps {
  plan: Plan;
  period: BillingPeriod;
  /** Billing period of the saved choice, if it is this plan. */
  current?: BillingPeriod;
  headingLevel?: "h2" | "h3";
  onSelect: (plan: Plan, intent: PlanIntent) => void;
}

export function PlanCard({ plan, period, current, headingLevel: Heading = "h3", onSelect }: PlanCardProps) {
  return (
    <article className="flex h-full flex-col rounded-panel border border-black-15 bg-black-10 p-6 xl:p-10 2xl:p-[50px]">
      <div className="flex items-center justify-between gap-3">
        <Heading className="text-card font-semibold">{plan.name}</Heading>
        {current && (
          <span className="rounded-full bg-red-45 px-3 py-1 text-xs font-semibold whitespace-nowrap">
            Current plan{current !== period && ` (${current})`}
          </span>
        )}
      </div>
      <p className="mt-2.5 text-body text-grey-60 2xl:mt-4">{plan.description}</p>
      <p className="my-6 xl:my-8 2xl:my-[35px]">
        <span className="text-section font-semibold">{formatPrice(plan.price[period])}</span>
        <span className="ml-1 text-body text-grey-60">/{period === "monthly" ? "month" : "year"}</span>
      </p>
      {current === period ? (
        <Button
          variant="secondary"
          className="mt-auto"
          aria-label={`Cancel Plan, ${plan.name}`}
          onClick={() => onSelect(plan, "cancel")}
        >
          Cancel Plan
        </Button>
      ) : (
        <div className="mt-auto grid grid-cols-2 gap-3 2xl:gap-5">
          <Button
            variant="secondary"
            className="px-2"
            aria-label={`Start Free Trial, ${plan.name}`}
            onClick={() => onSelect(plan, "trial")}
          >
            Start Free Trial
          </Button>
          <Button
            className="px-2"
            aria-label={`Choose Plan, ${plan.name}`}
            onClick={() => onSelect(plan, "choose")}
          >
            Choose Plan
          </Button>
        </div>
      )}
    </article>
  );
}
