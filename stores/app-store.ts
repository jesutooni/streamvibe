import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { plans, type BillingPeriod, type PlanId } from "@/config/plans";
import { isMediaType, type MediaSummary, type MediaType } from "@/lib/tmdb/types";

export interface SelectedPlan {
  id: PlanId;
  period: BillingPeriod;
}

/** Enough to draw a card without a request. */
export type SavedTitle = Pick<MediaSummary, "type" | "id" | "title" | "posterPath">;

interface PersistedState {
  plan: SelectedPlan | null;
  /** Newest first. */
  watchlist: SavedTitle[];
  /** Keys from `titleKey`. */
  likes: string[];
}

interface AppState extends PersistedState {
  /** Which prices are shown. Shared by every plan section, not saved. */
  billingPeriod: BillingPeriod;
  setBillingPeriod: (period: BillingPeriod) => void;
  selectPlan: (plan: SelectedPlan) => void;
  cancelPlan: () => void;
  toggleWatchlist: (title: SavedTitle) => void;
  toggleLike: (title: Pick<SavedTitle, "type" | "id">) => void;
}

export const STORAGE_KEY = "streamvibe";

/** Movie and show ids overlap on TMDB, so the type is part of the key. */
export function titleKey({ type, id }: { type: MediaType; id: number }) {
  return `${type}:${id}`;
}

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

/* Saved data may be edited, corrupted or from an older version, so check it. */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function parsePlan(value: unknown): SelectedPlan | null {
  if (!isRecord(value)) return null;
  const known = plans.find((plan) => plan.id === value.id);
  if (!known || (value.period !== "monthly" && value.period !== "yearly")) return null;
  return { id: known.id, period: value.period };
}

export function parseWatchlist(value: unknown): SavedTitle[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry: unknown) => {
    if (!isRecord(entry)) return [];
    const { type, id, title, posterPath } = entry;
    if (!isMediaType(type) || !Number.isInteger(id) || typeof title !== "string") return [];
    return { type, id: id as number, title, posterPath: typeof posterPath === "string" ? posterPath : null };
  });
}

function parseLikes(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((key): key is string => typeof key === "string" && /^(movie|show):\d+$/.test(key));
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      plan: null,
      watchlist: [],
      likes: [],
      billingPeriod: "monthly",
      setBillingPeriod: (billingPeriod) => set({ billingPeriod }),
      selectPlan: (plan) => set({ plan, billingPeriod: plan.period }),
      cancelPlan: () => set({ plan: null }),
      toggleWatchlist: ({ type, id, title, posterPath }) =>
        set(({ watchlist }) => {
          const rest = watchlist.filter((saved) => titleKey(saved) !== titleKey({ type, id }));
          const wasSaved = rest.length < watchlist.length;
          return { watchlist: wasSaved ? rest : [{ type, id, title, posterPath }, ...rest] };
        }),
      toggleLike: (title) =>
        set(({ likes }) => {
          const key = titleKey(title);
          return { likes: likes.includes(key) ? likes.filter((liked) => liked !== key) : [...likes, key] };
        }),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      partialize: ({ plan, watchlist, likes }): PersistedState => ({ plan, watchlist, likes }),
      // Nothing to convert yet. `merge` checks every field, whatever the version.
      migrate: (saved) => saved as PersistedState,
      merge: (saved, current) => {
        const data = isRecord(saved) ? saved : {};
        const plan = parsePlan(data.plan);
        return {
          ...current,
          plan,
          watchlist: parseWatchlist(data.watchlist),
          likes: parseLikes(data.likes),
          billingPeriod: plan?.period ?? current.billingPeriod,
        };
      },
      // Loaded by <StoreHydration> after React hydrates, so markup matches the server.
      skipHydration: true,
    },
  ),
);
