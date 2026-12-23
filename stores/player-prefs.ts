import { create } from "zustand";

interface PlayerPrefs {
  /** 0 to 1. */
  volume: number;
  muted: boolean;
  rate: number;
}

/** Carries volume and speed to the next episode. Forgotten when the tab closes. */
export const usePlayerPrefs = create<PlayerPrefs>()(() => ({ volume: 1, muted: false, rate: 1 }));
