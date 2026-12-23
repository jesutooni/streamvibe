import type { Metadata } from "next";
import { FaqSection } from "@/components/faq/faq-section";
import { CtaBanner } from "@/components/marketing/cta-banner";
import { PosterCollage } from "@/components/support/poster-collage";
import { SupportForm } from "@/components/support/support-form";
import { getWallPosters } from "@/lib/tmdb/queries";

export const metadata: Metadata = {
  title: "Support",
  description: "Answers to common questions about StreamVibe, and an example contact form.",
  alternates: { canonical: "/support" },
};

export default async function SupportPage() {
  const posters = await getWallPosters();

  return (
    <div className="container-page space-y-(--section-gap) pt-page-top">
      <section
        aria-labelledby="support-title"
        className="grid gap-[50px] lg:grid-cols-[265fr_607fr] lg:items-start lg:gap-10 xl:grid-cols-[429fr_801fr] xl:gap-[50px] 2xl:gap-[87px]"
      >
        <div>
          <h1 id="support-title" className="text-page font-bold">
            Welcome to our support page!
          </h1>
          <p className="mt-2 mb-10 text-body text-grey-60 2xl:mt-3.5 2xl:mb-[50px]">
            We&apos;re here to help you with any problems you may be having with our product.
          </p>
          <PosterCollage posters={posters} />
        </div>
        <SupportForm />
      </section>
      <FaqSection />
      <CtaBanner posters={posters} />
    </div>
  );
}
