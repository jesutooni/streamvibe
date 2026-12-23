"use client";

import { useRef, useState } from "react";
import { SectionHeader } from "@/components/ui/section-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { plans, type BillingPeriod, type Plan } from "@/config/plans";
import { useAppStore } from "@/stores/app-store";
import { useToastStore } from "@/stores/toast";
import { PlanCard, type PlanIntent } from "./plan-card";
import { PlanDialog, type PlanRequest } from "./plan-dialog";

const periods: { value: BillingPeriod; label: string }[] = [
  { value: "monthly", label: "Monthly" },
  { value: "yearly", label: "Yearly" },
];

interface PlansSectionProps {
  id?: string;
  headingLevel?: "h1" | "h2";
}

/** Plan cards with their billing tabs and confirmation. Used on Home and Subscriptions. */
export function PlansSection({ id, headingLevel }: PlansSectionProps) {
  const { plan: selected, billingPeriod, setBillingPeriod, selectPlan, cancelPlan } = useAppStore();
  const showToast = useToastStore((state) => state.show);

  // Kept after closing, so the dialog doesn't empty while it fades out.
  const [request, setRequest] = useState<PlanRequest | null>(null);
  const [open, setOpen] = useState(false);
  const openerRef = useRef<HTMLElement | null>(null);
  const headingId = `${id ?? "plans"}-title`;

  function openDialog(plan: Plan, intent: PlanIntent) {
    openerRef.current = document.activeElement as HTMLElement | null;
    setRequest({ plan, period: billingPeriod, intent });
    setOpen(true);
  }

  function confirm({ plan, period, intent }: PlanRequest) {
    if (intent === "cancel") {
      cancelPlan();
      showToast({ title: "Plan cancelled", description: "Your saved choice has been cleared." });
    } else {
      selectPlan({ id: plan.id, period });
      showToast({
        title: intent === "trial" ? `${plan.name} trial started` : `You're on the ${plan.name}`,
        description: "Demo only. You won't be charged.",
      });
    }
    setOpen(false);
  }

  /** Confirming swaps the card's buttons, so the opener may be gone. */
  function restoreFocus(event: Event) {
    event.preventDefault();
    const opener = openerRef.current;
    const fallback = document.querySelector<HTMLElement>(`[data-plan="${request?.plan.id}"] button`);
    (opener?.isConnected ? opener : fallback)?.focus();
  }

  return (
    <section id={id} aria-labelledby={headingId}>
      <Tabs value={billingPeriod} onValueChange={(value) => setBillingPeriod(value as BillingPeriod)}>
        <SectionHeader
          id={headingId}
          as={headingLevel}
          title="Choose the plan that's right for you"
          description="Join StreamVibe and select from our flexible subscription options tailored to suit your viewing preferences. Get ready for non-stop entertainment!"
          action={
            <TabsList aria-label="Billing period" className="w-fit">
              {periods.map(({ value, label }) => (
                <TabsTrigger key={value} value={value}>
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
          }
          className="mb-(--heading-gap)"
        />
        {periods.map(({ value }) => (
          <TabsContent key={value} value={value} tabIndex={-1} className="grid gap-5 lg:grid-cols-3 2xl:gap-[30px]">
            {plans.map((plan) => (
              <div key={plan.id} data-plan={plan.id}>
                <PlanCard
                  plan={plan}
                  period={value}
                  current={selected?.id === plan.id ? selected.period : undefined}
                  headingLevel={headingLevel === "h1" ? "h2" : "h3"}
                  onSelect={openDialog}
                />
              </div>
            ))}
          </TabsContent>
        ))}
      </Tabs>
      <PlanDialog
        request={request}
        open={open}
        onOpenChange={setOpen}
        onConfirm={confirm}
        onCloseAutoFocus={restoreFocus}
      />
    </section>
  );
}
