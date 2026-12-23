"use client";

import { Bell } from "lucide-react";
import { Popover } from "radix-ui";
import { navIconButton } from "./nav-icon-button";

/** Shell only. Phase 2 fills this with recent TMDB releases. */
export function Notifications() {
  return (
    <Popover.Root>
      <Popover.Trigger aria-label="New releases" className={navIconButton}>
        <Bell aria-hidden strokeWidth={1.75} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={12}
          collisionPadding={16}
          aria-label="New releases"
          className="animate-overlay z-40 w-80 rounded-panel border border-black-15 bg-black-10 p-5"
        >
          <p className="font-semibold">New releases</p>
          <p className="mt-1 text-sm text-grey-60">Nothing new to show yet.</p>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
