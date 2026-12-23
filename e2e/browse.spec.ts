import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const width of [320, 390, 768, 1024, 1440, 1920]) {
  test(`browse pages fit the screen at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/browse", "/browse/movie/1", "/browse/movie/1/top-10"]) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, path).toBe(0);
    }
  });
}

for (const width of [390, 1440]) {
  test(`browse pages have no accessibility violations at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/browse", "/browse/movie/1", "/browse/movie/1/top-10"]) {
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })), path).toEqual([]);
    }
  });
}

test("mobile tabs switch sections and live in the URL", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/browse");
  const movies = page.getByRole("heading", { name: "Must-Watch Movies" });
  const shows = page.getByRole("heading", { name: "Must-Watch Shows" });
  await expect(movies).toBeVisible();
  await expect(shows).toBeHidden();

  await page.getByRole("navigation", { name: "Movies or shows" }).getByRole("link", { name: "Shows" }).click();
  await expect(page).toHaveURL(/\?tab=shows$/);
  await expect(shows).toBeVisible();
  await expect(movies).toBeHidden();

  await page.goto("/browse?tab=shows#show-new");
  await expect(page.getByRole("heading", { name: "New Released Shows" })).toBeInViewport();
});

test("desktop shows both sections", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/browse");
  await expect(page.getByRole("heading", { name: "Must-Watch Movies" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Must-Watch Shows" })).toBeVisible();
});

test("the hero changes slide, hides the others, and can be paused", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/browse");
  const hero = page.getByRole("region", { name: "Featured titles" });
  // Playwright still counts elements inside `inert` slides, so pick the live one.
  const slide = hero.locator("li:not([inert])");
  await expect(slide).toHaveCount(1);
  await expect(slide.getByRole("heading", { name: "The Long Tide" })).toBeVisible();
  await hero.getByRole("button", { name: "Next title" }).click();
  await expect(slide.getByRole("heading", { name: "Northline" })).toBeVisible();
  await hero.getByRole("button", { name: "Pause slideshow" }).click();
  await expect(hero.getByRole("button", { name: "Resume slideshow" })).toBeVisible();
});

test("the watchlist and likes survive a reload", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/browse");
  const slide = page.getByRole("region", { name: "Featured titles" }).locator("li:not([inert])");
  const save = slide.getByRole("button", { name: "My List" });
  const like = slide.getByRole("button", { name: "Like" });
  await save.click();
  await like.click();
  await expect(save).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(save).toHaveAttribute("aria-pressed", "true");
  await expect(like).toHaveAttribute("aria-pressed", "true");
});

test("a genre page loads more, and recovers from a failed request", async ({ page }) => {
  await page.goto("/browse/movie/1");
  const cards = page.getByRole("main").getByRole("listitem");
  await expect(cards).toHaveCount(12);

  await page.route("**/api/genre-titles**", (route) => route.abort());
  await page.getByRole("button", { name: "Load more" }).click();
  await expect(page.getByText("We couldn't load more titles")).toBeVisible();

  await page.unroute("**/api/genre-titles**");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(cards).toHaveCount(24);
  await expect(page.getByRole("button", { name: "Load more" })).toBeHidden();
});

test("unknown genres are a 404", async ({ page }) => {
  for (const path of ["/browse/movie/999999", "/browse/music/1", "/browse/movie/999999/top-10"]) {
    expect((await page.goto(path))?.status(), path).toBe(404);
  }
});

test("resizing with reduced motion keeps the right number of carousel pages", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/browse");
  // Twelve sample titles, four to a page.
  const row = page.getByRole("region", { name: "Must-Watch Movies" });
  await expect(row.getByText("Page 1 of 3")).toBeAttached();
  await page.setViewportSize({ width: 1100, height: 900 });
  await expect(row.getByText("Page 1 of 4")).toBeAttached();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(row.getByText("Page 1 of 3")).toBeAttached();
});
