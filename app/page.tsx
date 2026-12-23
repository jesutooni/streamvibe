import { FaqSection } from "@/components/faq/faq-section";
import { Categories } from "@/components/home/categories";
import { HomeHero } from "@/components/home/hero";
import { CtaBanner } from "@/components/marketing/cta-banner";
import { DevicesSection } from "@/components/marketing/devices-section";
import { PlansSection } from "@/components/plans/plans-section";
import { interleavePosters } from "@/lib/tmdb/mappers";
import { getTrending } from "@/lib/tmdb/queries";

export default async function HomePage() {
  const [movies, shows] = await Promise.all([getTrending("movie"), getTrending("show")]);
  // Posters are decoration here, so a failed request just means fewer of them.
  const posters = interleavePosters(movies.ok ? movies.data : [], shows.ok ? shows.data : []);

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
