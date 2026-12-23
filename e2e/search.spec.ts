import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const cards = (page: Page) => page.getByRole("main").getByRole("listitem");

async function expectAccessible(page: Page, state: string) {
  await page.waitForTimeout(250); // Overlays fade in, which lowers contrast.
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })), state).toEqual([]);
}

for (const width of [320, 390, 768, 1024, 1440, 1920]) {
  test(`search fits the screen at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/search", "/search?q=the", `/search?q=${"w".repeat(100)}`]) {
      await page.goto(path);
      await expect(page.getByRole("searchbox")).toHaveValue(decodeURIComponent(path.split("q=")[1] ?? ""));
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, path).toBe(0);
    }
  });
}

for (const width of [390, 1440]) {
  test(`search and My List have no accessibility violations at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/search", "/search?q=the", "/search?q=zzz"]) {
      await page.goto(path);
      await expectAccessible(page, path);
    }
    await page.goto("/movie/1");
    await page.getByRole("button", { name: "My List" }).click();
    await page.goto("/browse");
    await expect(page.getByRole("region", { name: "My List" })).toBeVisible();
    await expectAccessible(page, "my list");
    if (width < 1024) await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("button", { name: /^Search/ }).click();
    await page.getByRole("searchbox").fill("the");
    await expect(page.getByRole("list", { name: "Suggestions" })).toBeVisible();
    await expectAccessible(page, "dialog");
  });
}

test("the dialog suggests titles, and Enter opens every result", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.getByRole("button", { name: "Search" }).click();
  await page.keyboard.type("harbour");
  const suggestions = page.getByRole("list", { name: "Suggestions" });
  await expect(suggestions.getByRole("link")).toHaveText([/Harbour Lights/]);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/search\?q=harbour$/);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(cards(page)).toHaveCount(1);

  await cards(page).getByRole("link", { name: "Harbour Lights" }).click();
  await expect(page).toHaveURL(/\/movie\/4$/);
});

test("on mobile, choosing a suggestion closes the menu too", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("button", { name: "Search movies and shows" }).click();
  await page.getByRole("searchbox").fill("northline");
  await page.getByRole("link", { name: /Northline/ }).click();
  await expect(page).toHaveURL(/\/show\/1$/);
  await expect(page.getByRole("heading", { level: 1, name: "Northline" })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("filters, load more and Back keep the page and address in step", async ({ page }) => {
  await page.goto("/search?q=the");
  await expect(cards(page)).toHaveCount(5);
  await page.getByRole("button", { name: "Load more" }).click();
  await expect(cards(page)).toHaveCount(6);
  await expect(page.getByRole("button", { name: "Load more" })).toHaveCount(0);

  const filters = page.getByRole("navigation", { name: "Filter results" });
  await filters.getByRole("link", { name: "Shows" }).click();
  await expect(page).toHaveURL(/q=the&type=show$/);
  await expect(cards(page)).toHaveCount(3);
  await expect(filters.getByRole("link", { name: "Shows" })).toHaveAttribute("aria-current", "true");

  // A new search keeps the filter.
  const box = page.getByRole("searchbox");
  await box.fill("harbour");
  await box.press("Enter");
  await expect(page.getByText('No shows match "harbour"')).toBeVisible();
  await page.goBack();
  await expect(box).toHaveValue("the");
  await expect(cards(page)).toHaveCount(3);
});

test("handles no search, no results, and odd input", async ({ page }) => {
  await page.goto("/search");
  await expect(page.getByText("What do you want to watch?")).toBeVisible();
  await page.goto("/search?q=zzz");
  await expect(page.getByText('No movies or shows match "zzz"')).toBeVisible();
  await page.goto("/search?q=the&q=zzz&type=person");
  await expect(cards(page)).toHaveCount(5);
  await page.goto(`/search?q=${encodeURIComponent('<img src=x onerror="alert(1)">')}`);
  await expect(page.getByText(/No movies or shows match "<img/)).toBeVisible();
});

test("the results page works without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  const response = await page.goto("/search?q=the");
  expect(await response?.text()).toContain("The Long Tide");
  await context.close();
});

test("My List appears on Browse, survives a reload, and can be emptied", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/browse");
  const row = page.getByRole("region", { name: "My List" });
  await expect(row).toHaveCount(0);
  for (const path of ["/movie/1", "/show/1"]) {
    await page.goto(path);
    await page.getByRole("button", { name: "My List" }).click();
    await expect(page.getByRole("button", { name: "My List" })).toHaveAttribute("aria-pressed", "true");
  }

  await page.goto("/browse");
  // Newest first.
  await expect(row.getByRole("link")).toHaveText(["Northline", "The Long Tide"]);
  await row.getByRole("button", { name: "Remove Northline from My List" }).click();
  await expect(row.getByRole("link")).toHaveText(["The Long Tide"]);
  await expect(page.locator("#my-list")).toBeFocused();
  await row.getByRole("button", { name: "Remove The Long Tide from My List" }).click();
  await expect(row).toHaveCount(0);
});
