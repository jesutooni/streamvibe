import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { plans, type BillingPeriod, type PlanId } from "@/config/plans";

export interface SelectedPlan {
  id: PlanId;
  period: BillingPeriod;
}

interface PersistedState {
  plan: SelectedPlan | null;
}

interface AppState extends PersistedState {
  /** Which prices are shown. Shared by every plan section, not saved. */
  billingPeriod: BillingPeriod;
  setBillingPeriod: (period: BillingPeriod) => void;
  selectPlan: (plan: SelectedPlan) => void;
  cancelPlan: () => void;
}

export const STORAGE_KEY = "streamvibe";

/** Storage can be blocked or full. The app keeps working, it just won't remember. */
const safeStorage: StateStorage = {
  getItem(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {}
  },
  removeItem(key) {
    try {
      window.localStorage.removeItem(key);
    } catch {}
  },
};

/** Saved data may be edited, corrupted or from an older version, so check it. */
export function parsePlan(value: unknown): SelectedPlan | null {
  if (typeof value !== "object" || value === null) return null;
  const { id, period } = value as Partial<SelectedPlan>;
  const known = plans.find((plan) => plan.id === id);
  if (!known || (period !== "monthly" && period !== "yearly")) return null;
  return { id: known.id, period };
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      plan: null,
      billingPeriod: "monthly",
      setBillingPeriod: (billingPeriod) => set({ billingPeriod }),
      selectPlan: (plan) => set({ plan, billingPeriod: plan.period }),
      cancelPlan: () => set({ plan: null }),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      partialize: ({ plan }): PersistedState => ({ plan }),
      // Nothing to convert yet. `merge` checks every field, whatever the version.
      migrate: (saved) => saved as PersistedState,
      merge: (saved, current) => {
        const plan = parsePlan((saved as Partial<PersistedState> | undefined)?.plan);
        return { ...current, plan, billingPeriod: plan?.period ?? current.billingPeriod };
      },
      // Loaded by <StoreHydration> after React hydrates, so markup matches the server.
      skipHydration: true,
    },
  ),
);
