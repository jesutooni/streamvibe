import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const widths = [390, 768, 1024, 1440, 1920];

async function openAt(page: Page, path: string, width: number) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
}

for (const width of widths) {
  test(`styleguide has no horizontal overflow at ${width}`, async ({ page }) => {
    await openAt(page, "/styleguide", width);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });
}

test("carousels don't overflow the page before JavaScript loads", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/styleguide");
  const box = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(box.scroll).toBe(box.client);
  await context.close();
});

for (const width of [390, 1440]) {
  test(`styleguide has no accessibility violations at ${width}`, async ({ page }) => {
    await openAt(page, "/styleguide", width);
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([]);
  });
}

test("mobile menu opens, closes with Escape and restores focus", async ({ page }) => {
  await openAt(page, "/", 390);
  const trigger = page.getByRole("button", { name: "Open menu" });
  await trigger.click();
  await expect(page.getByRole("dialog", { name: "Menu" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Support", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("skip link is the first tab stop and moves focus to main", async ({ page }) => {
  await openAt(page, "/", 1440);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to main content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
});

test("carousel controls follow the scroll position", async ({ page }) => {
  await openAt(page, "/styleguide", 1440);
  const carousel = page.getByRole("region", { name: "Trending Now" });
  const previous = carousel.getByRole("button", { name: "Previous" });
  const next = carousel.getByRole("button", { name: "Next" });
  await expect(carousel.getByText("Page 1 of 3")).toBeAttached();
  await expect(previous).toBeDisabled();
  await next.click();
  await next.click();
  await expect(carousel.getByText("Page 3 of 3")).toBeAttached();
  await expect(next).toBeDisabled();
  await expect(previous).toBeEnabled();
});

test("unknown pages show the 404", async ({ page }) => {
  const response = await page.goto("/nothing-here");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "We can't find that page" })).toBeVisible();
});
