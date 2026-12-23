import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { plans, type BillingPeriod, type PlanId } from "@/config/plans";
import {
  COMPLETE_AT,
  type EpisodeRef,
  MIN_SAVED_SECONDS,
  type PlayTarget,
  type Progress,
  progressKey,
  type SavedTitle,
  titleKey,
} from "@/lib/playback/progress";
import { isMediaType } from "@/lib/tmdb/types";

export { titleKey, type SavedTitle };

export interface SelectedPlan {
  id: PlanId;
  period: BillingPeriod;
}

/** A review written in this browser. It is never sent anywhere. */
export interface LocalReview {
  id: string;
  /** From `titleKey`. */
  title: string;
  name: string;
  /** Whole stars, 1 to 5. */
  rating: number;
  text: string;
  /** YYYY-MM-DD */
  date: string;
}

export const reviewLimits = { name: 40, text: 1000 };

interface PersistedState {
  plan: SelectedPlan | null;
  /** Newest first. */
  watchlist: SavedTitle[];
  /** Keys from `titleKey`. */
  likes: string[];
  /** Newest first, for every title. */
  reviews: LocalReview[];
  /** Keys from `progressKey`. */
  progress: Record<string, Progress>;
}

interface AppState extends PersistedState {
  /** Which prices are shown. Shared by every plan section, not saved. */
  billingPeriod: BillingPeriod;
  setBillingPeriod: (period: BillingPeriod) => void;
  selectPlan: (plan: SelectedPlan) => void;
  cancelPlan: () => void;
  toggleWatchlist: (title: SavedTitle) => void;
  toggleLike: (title: Pick<SavedTitle, "type" | "id">) => void;
  addReview: (review: Omit<LocalReview, "id" | "date">) => void;
  deleteReview: (id: string) => void;
  saveProgress: (target: PlayTarget, time: number, duration: number) => void;
  /** Forgets every episode of a show. */
  clearProgress: (title: Pick<SavedTitle, "type" | "id">) => void;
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

const stringOrNull = (value: unknown) => (typeof value === "string" ? value : null);
const isCount = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 0;

function parseTitle(value: unknown): SavedTitle | null {
  if (!isRecord(value)) return null;
  const { type, id, title, posterPath } = value;
  if (!isMediaType(type) || !isCount(id) || typeof title !== "string") return null;
  return { type, id, title, posterPath: stringOrNull(posterPath) };
}

export function parseWatchlist(value: unknown): SavedTitle[] {
  return Array.isArray(value) ? value.flatMap((entry) => parseTitle(entry) ?? []) : [];
}

function parseEpisode(value: unknown): EpisodeRef | null {
  if (!isRecord(value)) return null;
  const { season, number, title, stillPath } = value;
  if (!isCount(season) || !isCount(number) || typeof title !== "string") return null;
  return { season, number, title, stillPath: stringOrNull(stillPath) };
}

/** Keeps saved data small. The oldest entries go first. */
const MAX_PROGRESS = 200;

function trimProgress(progress: Record<string, Progress>) {
  const entries = Object.entries(progress);
  if (entries.length <= MAX_PROGRESS) return progress;
  return Object.fromEntries(entries.sort(([, a], [, b]) => b.updatedAt - a.updatedAt).slice(0, MAX_PROGRESS));
}

export function parseProgress(value: unknown): Record<string, Progress> {
  if (!isRecord(value)) return {};
  const entries = Object.values(value).flatMap((entry) => {
    if (!isRecord(entry)) return [];
    const title = parseTitle(entry.title);
    const episode = parseEpisode(entry.episode);
    const { time, duration, completed, updatedAt } = entry;
    if (!title || (title.type === "show") !== (episode !== null)) return [];
    if (!Number.isFinite(time) || !Number.isFinite(duration) || !Number.isFinite(updatedAt)) return [];
    if ((time as number) < 0 || (duration as number) <= 0 || (time as number) > (duration as number)) return [];
    const progress: Progress = {
      title,
      episode,
      next: parseEpisode(entry.next),
      backdropPath: stringOrNull(entry.backdropPath),
      time: time as number,
      duration: duration as number,
      completed: completed === true,
      updatedAt: updatedAt as number,
    };
    return [[progressKey(title, episode), progress] as const];
  });
  return trimProgress(Object.fromEntries(entries));
}

function isTitleKey(value: unknown): value is string {
  return typeof value === "string" && /^(movie|show):\d+$/.test(value);
}

function parseLikes(value: unknown): string[] {
  return Array.isArray(value) ? value.filter(isTitleKey) : [];
}

export function parseReviews(value: unknown): LocalReview[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry: unknown) => {
    if (!isRecord(entry)) return [];
    const { id, title, name, rating, text, date } = entry;
    if (typeof id !== "string" || !isTitleKey(title) || typeof name !== "string" || typeof text !== "string") return [];
    if (typeof rating !== "number" || ![1, 2, 3, 4, 5].includes(rating)) return [];
    if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return [];
    return { id, title, name: name.slice(0, reviewLimits.name), rating, text: text.slice(0, reviewLimits.text), date };
  });
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      plan: null,
      watchlist: [],
      likes: [],
      reviews: [],
      progress: {},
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
      addReview: (review) =>
        set(({ reviews }) => {
          const now = new Date();
          // Not randomUUID, which browsers only offer over HTTPS.
          const id = `${now.getTime()}-${Math.random().toString(36).slice(2)}`;
          return { reviews: [{ ...review, id, date: now.toISOString().slice(0, 10) }, ...reviews] };
        }),
      deleteReview: (id) => set(({ reviews }) => ({ reviews: reviews.filter((review) => review.id !== id) })),
      saveProgress: ({ title, backdropPath, episode, next }, time, duration) => {
        if (!(duration > 0) || time < MIN_SAVED_SECONDS) return;
        const entry: Progress = {
          title,
          backdropPath,
          episode,
          next,
          time: Math.min(time, duration),
          duration,
          completed: time / duration >= COMPLETE_AT,
          updatedAt: Date.now(),
        };
        set(({ progress }) => ({ progress: trimProgress({ ...progress, [progressKey(title, episode)]: entry }) }));
      },
      clearProgress: (title) =>
        set(({ progress }) => ({
          progress: Object.fromEntries(
            Object.entries(progress).filter(([, entry]) => titleKey(entry.title) !== titleKey(title)),
          ),
        })),
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      partialize: ({ plan, watchlist, likes, reviews, progress }): PersistedState => ({
        plan,
        watchlist,
        likes,
        reviews,
        progress,
      }),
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
          reviews: parseReviews(data.reviews),
          progress: parseProgress(data.progress),
          billingPeriod: plan?.period ?? current.billingPeriod,
        };
      },
      // Loaded by <StoreHydration> after React hydrates, so markup matches the server.
      skipHydration: true,
    },
  ),
);
