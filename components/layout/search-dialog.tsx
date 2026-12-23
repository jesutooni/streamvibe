"use client";

import { Search } from "lucide-react";
import type { ReactNode } from "react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/state-message";

/** Shell only. Phase 6 adds the input and debounced results. */
export function SearchDialog({ children }: { children: ReactNode }) {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent title="Search" className="max-w-2xl">
        <EmptyState
          className="mt-6"
          icon={<Search />}
          title="Search isn't ready yet"
          description="You'll be able to look up movies and shows here."
        />
      </DialogContent>
    </Dialog>
  );
}
