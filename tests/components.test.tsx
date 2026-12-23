import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FaqList } from "@/components/faq/faq-list";
import { MediaCard } from "@/components/media/media-card";
import { PlanCard } from "@/components/plans/plan-card";
import { CarouselControls } from "@/components/ui/carousel";
import { StarRating } from "@/components/ui/star-rating";
import { faqs } from "@/config/faqs";
import { plans } from "@/config/plans";
import type { MediaSummary } from "@/lib/tmdb/types";

describe("StarRating", () => {
  it("draws half stars and describes the exact value", () => {
    const { container } = render(<StarRating value={3.6} />);
    expect(screen.getByRole("img", { name: "3.6 out of 5 stars" })).toBeInTheDocument();
    const fills = [...container.querySelectorAll("[data-fill]")].map((star) => star.getAttribute("data-fill"));
    expect(fills).toEqual(["1", "1", "1", "0.5", "0"]);
  });
});

describe("FaqList", () => {
  it("opens the first item by default and shows one at a time", async () => {
    render(<FaqList faqs={faqs} />);
    const first = screen.getByRole("button", { name: /What is StreamVibe\?/ });
    const second = screen.getByRole("button", { name: /How much does StreamVibe cost/ });
    expect(first).toHaveAttribute("aria-expanded", "true");

    await userEvent.click(second);
    expect(first).toHaveAttribute("aria-expanded", "false");
    expect(second).toHaveAttribute("aria-expanded", "true");
  });
});

describe("CarouselControls", () => {
  it("disables the button at each end", () => {
    const props = { count: 3, label: "Rows", onPrevious: vi.fn(), onNext: vi.fn() };
    const { rerender } = render(<CarouselControls {...props} selected={0} />);
    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next" })).toBeEnabled();

    rerender(<CarouselControls {...props} selected={2} />);
    expect(screen.getByRole("button", { name: "Previous" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  });
});

describe("PlanCard", () => {
  it("shows the yearly price and reports the choice", async () => {
    const onSelect = vi.fn();
    render(<PlanCard plan={plans[0]} period="yearly" onSelect={onSelect} />);
    expect(screen.getByText("₦9,000")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Choose Plan/ }));
    expect(onSelect).toHaveBeenCalledWith(plans[0], "choose");
  });
});

const dune: MediaSummary = {
  type: "movie",
  id: 7,
  title: "Dune",
  posterPath: null,
  releaseDate: null,
  voteCount: 1200,
  voteAverage: 8,
};

describe("MediaCard", () => {
  it("is one link and leaves out missing details", () => {
    render(<MediaCard item={dune} />);
    const link = screen.getByRole("link", { name: /Dune.*1.2K votes/ });
    expect(link).toHaveAttribute("href", "/movie/7");
    expect(screen.queryByText(/min/)).not.toBeInTheDocument();
  });
});
