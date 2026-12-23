import type { Metadata } from "next";
import { FaqSection } from "@/components/faq/faq-section";
import { Categories } from "@/components/home/categories";
import { HomeHero } from "@/components/home/hero";
import { CtaBanner } from "@/components/marketing/cta-banner";
import { DevicesSection } from "@/components/marketing/devices-section";
import { PlansSection } from "@/components/plans/plans-section";
import { getWallPosters } from "@/lib/tmdb/queries";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const posters = await getWallPosters();

  return (
    <>
      <HomeHero posters={posters} />
      <div className="container-page mt-(--hero-gap) space-y-(--section-gap)">
        <div id="categories">
          <Categories />
        </div>
        <DevicesSection />
        <FaqSection />
        <PlansSection id="pricing" />
        <CtaBanner posters={posters} />
      </div>
    </>
  );
}
