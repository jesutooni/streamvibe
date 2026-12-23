import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const width of [320, 390, 768, 1024, 1440, 1920]) {
  test(`home fits the screen at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });
}

for (const width of [390, 1440]) {
  test(`home has no accessibility violations at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([]);
  });
}

test("a chosen plan is still there after a reload", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  await page.goto("/");
  await page.getByRole("button", { name: "Start Free Trial, Premium Plan" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("Demo only. You won't be charged.")).toBeVisible();
  await dialog.getByRole("button", { name: "Start Free Trial" }).click();
  await expect(page.getByText("Premium Plan trial started", { exact: true })).toBeVisible();

  await page.reload();
  const card = page.getByRole("article").filter({ hasText: "Premium Plan" });
  await expect(card.getByText("Current plan")).toBeVisible();
  expect(errors).toEqual([]);
});

test("the bell lists recent releases", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.getByRole("button", { name: "New releases" }).click();
  await expect(page.getByRole("dialog", { name: "New releases" }).getByRole("link")).toHaveCount(5);
});
