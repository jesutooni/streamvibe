"use client";

import { Tabs as RadixTabs } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export const Tabs = RadixTabs.Root;
export const TabsContent = RadixTabs.Content;

export function TabsList({ className, ...props }: ComponentProps<typeof RadixTabs.List>) {
  return (
    <RadixTabs.List
      className={cn(
        "inline-flex rounded-poster border border-black-15 bg-black-06 p-2 2xl:p-2.5",
        className,
      )}
      {...props}
    />
  );
}

export function TabsTrigger({ className, ...props }: ComponentProps<typeof RadixTabs.Trigger>) {
  return (
    <RadixTabs.Trigger
      className={cn(
        "h-[45px] flex-1 rounded-control px-5 text-label font-medium whitespace-nowrap text-grey-60 transition-colors 2xl:h-[55px] 2xl:px-6",
        "hoverable:hover:text-white data-[state=active]:bg-black-12 data-[state=active]:text-white",
        className,
      )}
      {...props}
    />
  );
}
