"use client";

import { Search, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { useState } from "react";
import { MenuIcon } from "@/components/icons";
import { Logo } from "./logo";
import { NavLinks } from "./nav-links";
import { SearchDialog } from "./search-dialog";

const squareButton =
  "flex size-12 items-center justify-center rounded-control border-3 border-black-15 bg-black-10";

export function MobileMenu() {
  const [open, setOpen] = useState(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger aria-label="Open menu" className={squareButton}>
        <MenuIcon className="size-6" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          className="animate-overlay fixed inset-0 z-40 flex flex-col overflow-y-auto bg-black-08 px-(--gutter) pb-8 lg:hidden"
        >
          <Dialog.Title className="sr-only">Menu</Dialog.Title>
          <div className="flex h-(--nav-height) shrink-0 items-center justify-between">
            <div onClick={() => setOpen(false)}>
              <Logo />
            </div>
            <Dialog.Close aria-label="Close menu" className={squareButton}>
              <X className="size-6" aria-hidden />
            </Dialog.Close>
          </div>
          <SearchDialog onNavigate={() => setOpen(false)}>
            <button
              type="button"
              className="mb-6 flex h-14 items-center gap-3 rounded-control border border-black-15 bg-black-06 px-5 text-left text-grey-60"
            >
              <Search className="size-5" aria-hidden />
              Search movies and shows
            </button>
          </SearchDialog>
          <nav aria-label="Main">
            <NavLinks layout="stack" onNavigate={() => setOpen(false)} />
          </nav>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
