"use client";

import { X } from "lucide-react";
import { Toast } from "radix-ui";
import { useToastStore } from "@/stores/toast";

export function Toaster() {
  const { toasts, dismiss } = useToastStore();

  return (
    <Toast.Provider duration={5000}>
      {toasts.map((toast) => (
        <Toast.Root
          key={toast.id}
          onOpenChange={(open) => {
            if (!open) dismiss(toast.id);
          }}
          className="animate-overlay flex items-start justify-between gap-4 rounded-panel border border-black-20 bg-black-10 p-4 shadow-2xl shadow-black"
        >
          <div>
            <Toast.Title className="font-semibold">{toast.title}</Toast.Title>
            {toast.description && (
              <Toast.Description className="text-sm text-grey-60">{toast.description}</Toast.Description>
            )}
          </div>
          <Toast.Close
            aria-label="Dismiss"
            className="-m-2 flex size-11 shrink-0 items-center justify-center rounded-control text-grey-60 hoverable:hover:text-white"
          >
            <X className="size-5" aria-hidden />
          </Toast.Close>
        </Toast.Root>
      ))}
      <Toast.Viewport className="fixed right-4 bottom-4 z-60 flex w-[calc(100%-32px)] max-w-sm flex-col gap-2 outline-none" />
    </Toast.Provider>
  );
}
