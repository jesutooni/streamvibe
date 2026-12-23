"use client";

import { SectionHeader } from "@/components/ui/section-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { type BillingPeriod, type Plan, planFeatures, plans } from "@/config/plans";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/format";
import { useAppStore } from "@/stores/app-store";

const shortName = (plan: Plan) => plan.name.replace(" Plan", "");

function Price({ plan, period }: { plan: Plan; period: BillingPeriod }) {
  return (
    <>
      <span className="font-semibold">{formatPrice(plan.price[period])}</span>/
      {period === "monthly" ? "Month" : "Year"}
    </>
  );
}

function ComparisonTable({ period }: { period: BillingPeriod }) {
  const cell = "border-black-15 p-4 text-left align-middle not-first:border-l xl:p-6 2xl:p-[30px]";
  return (
    <div className="overflow-hidden rounded-panel border border-black-15 max-md:hidden">
      <table aria-labelledby="compare-title" className="w-full table-fixed text-body text-grey-60">
        <thead className="bg-black-06 text-small-heading text-white">
          <tr>
            <th scope="col" className={cn(cell, "font-semibold")}>
              Features
            </th>
            {plans.map((plan) => (
              <th key={plan.id} scope="col" className={cn(cell, "font-semibold")}>
                <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  {shortName(plan)}
                  {plan.popular && (
                    <span className="rounded-[4px] bg-red-45 px-1.5 py-0.5 text-sm font-medium 2xl:text-base">
                      Popular
                    </span>
                  )}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="border-t border-black-15">
            <th scope="row" className={cn(cell, "font-medium")}>
              Price
            </th>
            {plans.map((plan) => (
              <td key={plan.id} className={cell}>
                <Price plan={plan} period={period} />
              </td>
            ))}
          </tr>
          {planFeatures.map(({ label, values }) => (
            <tr key={label} className="border-t border-black-15">
              <th scope="row" className={cn(cell, "font-medium")}>
                {label}
              </th>
              {plans.map(({ id }) => (
                <td key={id} className={cell}>
                  {values[id]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Below 768 there's only room for one plan at a time. */
function ComparisonTabs({ period }: { period: BillingPeriod }) {
  return (
    <Tabs defaultValue="standard" className="md:hidden">
      <TabsList aria-label="Plan to show" className="flex w-full">
        {plans.map((plan) => (
          <TabsTrigger key={plan.id} value={plan.id} className="px-2">
            {shortName(plan)}
          </TabsTrigger>
        ))}
      </TabsList>
      {plans.map((plan) => (
        <TabsContent
          key={plan.id}
          value={plan.id}
          className="mt-5 rounded-panel border border-black-15 bg-black-06 p-6"
        >
          {/* Price and the free trial share the first line, as in the design. */}
          <dl className="grid grid-flow-row-dense grid-cols-2 gap-x-5 gap-y-6 text-body font-medium">
            <div>
              <dt className="text-grey-60">Price</dt>
              <dd className="mt-1">
                <Price plan={plan} period={period} />
              </dd>
            </div>
            {planFeatures.map(({ label, values, wide }) => (
              <div key={label} className={cn(wide && "col-span-2")}>
                <dt className="text-grey-60">{label}</dt>
                <dd className="mt-1">{values[plan.id]}</dd>
              </div>
            ))}
          </dl>
        </TabsContent>
      ))}
    </Tabs>
  );
}

/** Follows the Monthly and Yearly tabs above it. */
export function PlanComparison() {
  const period = useAppStore((state) => state.billingPeriod);
  return (
    <section id="compare" aria-labelledby="compare-title">
      <SectionHeader
        id="compare-title"
        size="page"
        title="Compare our plans and find the right one for you"
        description="StreamVibe offers three different plans to fit your needs: Basic, Standard, and Premium. Compare the features of each plan and choose the one that's right for you."
        className="mb-(--heading-gap)"
      />
      <ComparisonTable period={period} />
      <ComparisonTabs period={period} />
    </section>
  );
}
