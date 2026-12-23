"use client";

import type { ReactNode } from "react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";

interface TrailerDialogProps {
  title: string;
  /** YouTube video id. */
  videoKey: string;
  children: ReactNode;
}

/** Plays the official trailer with YouTube's own player. It loads only once opened. */
export function TrailerDialog({ title, videoKey, children }: TrailerDialogProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent title={`${title}: trailer`} className="max-w-4xl">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoKey}?autoplay=1`}
          title={`${title} trailer on YouTube`}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="mt-5 aspect-video w-full rounded-control bg-black"
        />
      </DialogContent>
    </Dialog>
  );
}
