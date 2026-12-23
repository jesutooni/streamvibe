import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { PlansSection } from "@/components/plans/plans-section";
import { parsePlan, parseWatchlist, STORAGE_KEY, useAppStore } from "@/stores/app-store";

beforeEach(() => {
  localStorage.clear();
  useAppStore.setState({ plan: null, billingPeriod: "monthly" });
});

describe("saved plan", () => {
  it("rejects anything it doesn't recognise", () => {
    expect(parsePlan({ id: "basic", period: "yearly", extra: 1 })).toEqual({ id: "basic", period: "yearly" });
    for (const bad of [null, "basic", {}, { id: "gold", period: "monthly" }, { id: "basic", period: "weekly" }]) {
      expect(parsePlan(bad)).toBeNull();
    }
  });

  it("restores a saved plan and shows its billing period", async () => {
    const plan = { id: "premium", period: "yearly" };
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ state: { plan }, version: 1 }));
    await useAppStore.persist.rehydrate();
    expect(useAppStore.getState()).toMatchObject({ plan, billingPeriod: "yearly" });
  });

  it("survives corrupted and blocked storage", async () => {
    localStorage.setItem(STORAGE_KEY, "{not json");
    await useAppStore.persist.rehydrate();
    expect(useAppStore.getState().plan).toBeNull();

    const blocked = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("blocked", "SecurityError");
    });
    expect(() => useAppStore.getState().selectPlan({ id: "basic", period: "monthly" })).not.toThrow();
    expect(useAppStore.getState().plan?.id).toBe("basic");
    blocked.mockRestore();
  });
});

describe("watchlist and likes", () => {
  const dune = { type: "movie", id: 1, title: "Dune", posterPath: "/d.jpg" } as const;

  it("toggles titles, newest first, keeping movie and show ids apart", () => {
    useAppStore.setState({ watchlist: [], likes: [] });
    const { toggleWatchlist, toggleLike } = useAppStore.getState();
    toggleWatchlist(dune);
    toggleWatchlist({ ...dune, type: "show" });
    expect(useAppStore.getState().watchlist.map(({ type }) => type)).toEqual(["show", "movie"]);
    toggleWatchlist(dune);
    expect(useAppStore.getState().watchlist.map(({ type }) => type)).toEqual(["show"]);

    toggleLike(dune);
    expect(useAppStore.getState().likes).toEqual(["movie:1"]);
    toggleLike(dune);
    expect(useAppStore.getState().likes).toEqual([]);
  });

  it("drops damaged entries but keeps good ones", () => {
    expect(parseWatchlist([dune, { ...dune, type: "song" }, { id: 2 }, null, { ...dune, id: "3" }])).toEqual([dune]);
    expect(parseWatchlist("nope")).toEqual([]);
  });
});

describe("PlansSection", () => {
  it("confirms, marks, and cancels a plan, keeping focus on the card", async () => {
    const user = userEvent.setup();
    render(<PlansSection />);

    await user.click(screen.getByRole("tab", { name: "Yearly" }));
    await user.click(screen.getByRole("button", { name: "Choose Plan, Standard Plan" }));
    const dialog = screen.getByRole("dialog", { name: "Choose the Standard Plan?" });
    expect(dialog).toHaveAccessibleDescription("Demo only. You won't be charged.");
    expect(within(dialog).getByText("$129.90/year")).toBeInTheDocument();
    expect(useAppStore.getState().plan).toBeNull();

    await user.click(within(dialog).getByRole("button", { name: "Confirm Plan" }));
    expect(useAppStore.getState().plan).toEqual({ id: "standard", period: "yearly" });
    const cancel = await screen.findByRole("button", { name: "Cancel Plan, Standard Plan" });
    await waitFor(() => expect(cancel).toHaveFocus());

    await user.click(screen.getByRole("tab", { name: "Monthly" }));
    expect(screen.getByText("Current plan (yearly)")).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Yearly" }));
    await user.click(screen.getByRole("button", { name: "Cancel Plan, Standard Plan" }));
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Cancel Plan" }));
    expect(useAppStore.getState().plan).toBeNull();
  });
});
