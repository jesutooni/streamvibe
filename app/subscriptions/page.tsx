import type { Metadata } from "next";
import { CtaBanner } from "@/components/marketing/cta-banner";
import { PlanComparison } from "@/components/plans/plan-comparison";
import { PlansSection } from "@/components/plans/plans-section";
import { getWallPosters } from "@/lib/tmdb/queries";

export const metadata: Metadata = {
  title: "Subscriptions",
  description: "Compare the Basic, Standard and Premium plans. Demo only, with no payments.",
  alternates: { canonical: "/subscriptions" },
};

export default async function SubscriptionsPage() {
  const posters = await getWallPosters();

  return (
    <div className="container-page space-y-(--section-gap) pt-page-top">
      <PlansSection id="plans" headingLevel="h1" />
      <PlanComparison />
      <CtaBanner posters={posters} href="/subscriptions#plans" />
    </div>
  );
}
