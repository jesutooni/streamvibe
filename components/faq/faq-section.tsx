import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/section-header";
import { faqs } from "@/config/faqs";
import { FaqList } from "./faq-list";

export function FaqSection() {
  return (
    <section id="faq" aria-labelledby="faq-title">
      <SectionHeader
        id="faq-title"
        title="Frequently Asked Questions"
        description="Got questions? We've got answers! Check out our FAQ section to find answers to the most common questions about StreamVibe."
        action={
          <Button asChild className="w-fit">
            <Link href="/support#contact">Ask a Question</Link>
          </Button>
        }
        className="mb-(--heading-gap)"
      />
      <FaqList faqs={faqs} />
    </section>
  );
}
