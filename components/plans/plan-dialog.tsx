"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";
import type { BillingPeriod, Plan } from "@/config/plans";
import { formatPrice } from "@/lib/format";
import type { PlanIntent } from "./plan-card";

export interface PlanRequest {
  plan: Plan;
  period: BillingPeriod;
  intent: PlanIntent;
}

const copy: Record<PlanIntent, { title: (name: string) => string; confirm: string; dismiss: string }> = {
  trial: { title: (name) => `Start a free trial of the ${name}?`, confirm: "Start Free Trial", dismiss: "Not now" },
  choose: { title: (name) => `Choose the ${name}?`, confirm: "Confirm Plan", dismiss: "Not now" },
  cancel: { title: (name) => `Cancel the ${name}?`, confirm: "Cancel Plan", dismiss: "Keep Plan" },
};

interface PlanDialogProps {
  request: PlanRequest | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (request: PlanRequest) => void;
  onCloseAutoFocus: (event: Event) => void;
}

export function PlanDialog({ request, open, onOpenChange, onConfirm, onCloseAutoFocus }: PlanDialogProps) {
  if (!request) return null;
  const { plan, period, intent } = request;
  const { title, confirm, dismiss } = copy[intent];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        title={title(plan.name)}
        description={
          intent === "cancel"
            ? "This clears the choice saved in this browser."
            : "Demo only. You won't be charged."
        }
        onCloseAutoFocus={onCloseAutoFocus}
      >
        <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 rounded-control border border-black-15 bg-black-06 p-4 text-body">
          <dt className="text-grey-60">Plan</dt>
          <dd className="text-right font-medium">{plan.name}</dd>
          <dt className="text-grey-60">Billing</dt>
          <dd className="text-right font-medium">{period === "monthly" ? "Monthly" : "Yearly"}</dd>
          <dt className="text-grey-60">Listed price</dt>
          <dd className="text-right font-medium">
            {formatPrice(plan.price[period])}/{period === "monthly" ? "month" : "year"}
          </dd>
        </dl>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <DialogClose asChild>
            <Button variant="secondary">{dismiss}</Button>
          </DialogClose>
          <Button onClick={() => onConfirm(request)}>{confirm}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
