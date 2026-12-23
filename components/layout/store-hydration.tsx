"use client";

import { useEffect } from "react";
import { useAppStore } from "@/stores/app-store";

export function StoreHydration() {
  useEffect(() => {
    void useAppStore.persist.rehydrate();
  }, []);
  return null;
}
