"use client";

import { Accordion as RadixAccordion } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

/** Unstyled behaviour plus open/close animation. FAQ and seasons add their own look. */
export const Accordion = RadixAccordion.Root;
export const AccordionItem = RadixAccordion.Item;
export const AccordionHeader = RadixAccordion.Header;
export const AccordionTrigger = RadixAccordion.Trigger;

export function AccordionContent({ className, ...props }: ComponentProps<typeof RadixAccordion.Content>) {
  return <RadixAccordion.Content className={cn("animate-accordion", className)} {...props} />;
}
