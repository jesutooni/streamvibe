"use client";

import { Minus, Plus } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionHeader,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { Faq } from "@/config/faqs";

function FaqItem({ faq, number }: { faq: Faq; number: number }) {
  return (
    <AccordionItem value={String(number)} className="group/item">
      <AccordionHeader>
        <AccordionTrigger className="group flex w-full items-center gap-4 px-2.5 py-8 text-left data-[state=open]:pb-4 xl:p-6 xl:data-[state=open]:pb-0 2xl:gap-5 2xl:p-[34px] 2xl:data-[state=open]:pb-0">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-control border border-black-15 bg-black-12 text-body font-semibold xl:size-[54px] 2xl:size-16">
            {String(number).padStart(2, "0")}
          </span>
          <span className="flex-1 text-question font-medium">{faq.question}</span>
          <Plus className="size-6 shrink-0 group-data-[state=open]:hidden 2xl:size-[30px]" aria-hidden />
          <Minus className="hidden size-6 shrink-0 group-data-[state=open]:block 2xl:size-[30px]" aria-hidden />
        </AccordionTrigger>
      </AccordionHeader>
      <AccordionContent>
        <p className="px-2.5 pb-8 text-body text-grey-60 xl:pr-[70px] xl:pb-6 xl:pl-[94px] 2xl:pb-[34px] 2xl:pl-[118px]">
          {faq.answer}
        </p>
      </AccordionContent>
      <div aria-hidden className="faq-divider group-last/item:lg:hidden" />
    </AccordionItem>
  );
}

export function FaqList({ faqs }: { faqs: Faq[] }) {
  const half = Math.ceil(faqs.length / 2);
  const columns = [faqs.slice(0, half), faqs.slice(half)];

  return (
    <Accordion
      type="single"
      collapsible
      defaultValue="1"
      className="grid items-start lg:grid-cols-2 lg:gap-x-10 2xl:gap-x-20"
    >
      {columns.map((column, columnIndex) => (
        <div key={columnIndex} className="last:[&>*:last-child>.faq-divider]:hidden">
          {column.map((faq, index) => (
            <FaqItem key={faq.question} faq={faq} number={columnIndex * half + index + 1} />
          ))}
        </div>
      ))}
    </Accordion>
  );
}
