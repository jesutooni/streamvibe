import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const paths = ["/movie/1", "/show/1"];

for (const width of [320, 390, 768, 1024, 1440, 1920]) {
  test(`detail pages fit the screen at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of paths) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, path).toBe(0);
    }
  });
}

for (const width of [390, 1440]) {
  test(`detail pages have no accessibility violations at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of paths) {
      await page.goto(path);
      const scan = async (state: string) => {
        const { violations } = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze();
        expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })), state).toEqual([]);
      };
      await scan(path);
      await page.getByRole("button", { name: "Add Your Review" }).click();
      await page.getByRole("button", { name: "Save Review" }).click();
      await expect(page.getByText("Enter your name.")).toBeVisible();
      await page.waitForTimeout(250); // The dialog fades in, which lowers contrast.
      await scan(`${path} review dialog`);
    }
  });
}

test("browse leads to a movie, and the nav stays marked", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/browse");
  await page.getByRole("region", { name: "Must-Watch Movies" }).getByRole("link").first().click();
  await expect(page).toHaveURL(/\/movie\/1$/);
  await expect(page.getByRole("heading", { level: 1, name: "The Long Tide" })).toBeVisible();
  await expect(page).toHaveTitle("The Long Tide (2024) | StreamVibe");
  await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Movies & Shows" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(page.getByRole("heading", { name: "Seasons and Episodes" })).toHaveCount(0);
});

test("facts sit between description and cast on mobile, and beside them on desktop", async ({ page }) => {
  const top = async (name: string) => (await page.getByRole("region", { name, exact: true }).first().boundingBox())!;
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/movie/1");
  const [description, details, cast] = [await top("Description"), await top("Details"), await top("Cast")];
  expect(description.y).toBeLessThan(details.y);
  expect(details.y).toBeLessThan(cast.y);

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(async () => {
    const [main, side] = [await top("Description"), await top("Details")];
    expect(side.y).toBe(main.y);
    expect(side.x).toBeGreaterThan(main.x + main.width);
    expect(side.width).toBe(416);
  }).toPass();
});

test("seasons load when opened, and recover from a failure", async ({ page }) => {
  await page.goto("/show/1");
  const panel = page.getByRole("region", { name: "Seasons and Episodes" });
  await expect(panel.getByRole("button", { name: /^(Season|Specials)/ })).toHaveText([/Season 01/, /Season 02/, /Specials/]);
  await expect(panel.getByRole("link", { name: /^Play episode/ })).toHaveCount(4);

  await page.route("**/api/episodes**", (route) => route.abort());
  await panel.getByRole("button", { name: /Season 02/ }).click();
  await expect(panel.getByText("We couldn't load these episodes.")).toBeVisible();
  await page.unroute("**/api/episodes**");
  await panel.getByRole("button", { name: "Try again" }).click();
  await expect(panel.getByRole("link", { name: /^Play episode/ })).toHaveCount(3);
});

test("a review survives a reload and can be deleted", async ({ page }) => {
  await page.goto("/movie/1");
  await page.getByRole("button", { name: "Add Your Review" }).click();
  await page.getByLabel("Name").fill("Alex");
  await page.getByText("4 stars", { exact: true }).locator("..").click();
  await page.getByLabel("Review", { exact: true }).fill("Worth a second watch.");
  await page.getByRole("button", { name: "Save Review" }).click();
  await expect(page.getByRole("article").first()).toContainText("Worth a second watch.");

  await page.reload();
  await expect(page.getByRole("article").first()).toContainText("Your review");
  await page.getByRole("button", { name: "Delete your review" }).click();
  await expect(page.getByText("Worth a second watch.")).toHaveCount(0);
  await expect(page.getByText("Not rated yet")).toBeVisible();
});

test("long reviews open in full", async ({ page }) => {
  await page.goto("/movie/1");
  await page.getByRole("button", { name: "Read more of Sam Okoro's review" }).click();
  await expect(page.getByRole("dialog")).toContainText("I would happily watch it again.");
});

test("unknown titles are a 404", async ({ page }) => {
  for (const path of ["/movie/999999", "/show/999999", "/movie/abc", "/movie/01"]) {
    expect((await page.goto(path))?.status(), path).toBe(404);
  }
});
