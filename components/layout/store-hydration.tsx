"use client";

import { useEffect } from "react";
import { useAppStore } from "@/stores/app-store";

/** Loads saved browser state once React has hydrated. */
export function StoreHydration() {
  useEffect(() => {
    void useAppStore.persist.rehydrate();
  }, []);
  return null;
}
