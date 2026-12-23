import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function expectAccessible(page: Page, state: string) {
  await page.waitForTimeout(250); // Overlays fade in, which lowers contrast.
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })), state).toEqual([]);
}

for (const width of [320, 390, 768, 1024, 1440, 1920]) {
  test(`Support and Subscriptions fit the screen at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/support", "/subscriptions"]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      if (path === "/support") await page.getByRole("button", { name: "Send Message" }).click();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, path).toBe(0);
    }
  });
}

for (const width of [390, 1440]) {
  test(`Support and Subscriptions have no accessibility violations at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/support");
    await expectAccessible(page, "support");
    await page.getByRole("button", { name: "Send Message" }).click();
    await expect(page.getByLabel("First Name")).toBeFocused();
    await expectAccessible(page, "support with errors");
    await page.goto("/subscriptions");
    await expectAccessible(page, "subscriptions");
    await page.getByRole("button", { name: "Start Free Trial, Basic Plan" }).click();
    await expectAccessible(page, "plan dialog");
  });
}

test("the support form keeps and sends nothing", async ({ page }) => {
  await page.goto("/support");
  await page.getByLabel("First Name").fill("Zebediah");
  await page.getByLabel("Last Name").fill("Quill");
  await page.getByLabel("Email").fill("zeb@example.com");
  await page.getByLabel("Country code").selectOption("KE");
  await page.getByLabel("Phone Number").fill("712345678");
  await page.getByLabel("Message").fill("Is anyone there?");
  await page.getByRole("checkbox").check();

  const sent: string[] = [];
  page.on("request", (request) => sent.push(`${request.method()} ${request.url()} ${request.postData() ?? ""}`));
  await page.getByRole("button", { name: "Send Message" }).click();
  await expect(page.getByRole("heading", { name: /nothing was sent/ })).toBeFocused();
  expect(sent.filter((request) => /zeb|quill|712345678|anyone/i.test(request) || request.startsWith("POST"))).toEqual([]);
  await expect(page).toHaveURL(/\/support$/);
  const saved = await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie]));
  expect(saved).not.toMatch(/zeb|quill|712345678|anyone/i);
});

test("the support form can't be submitted before JavaScript loads", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/support");
  await page.getByLabel("First Name").fill("Zebediah");
  await page.getByLabel("First Name").press("Enter");
  await expect(page.getByRole("button", { name: "Send Message" })).toBeDisabled();
  await expect(page).toHaveURL(/\/support$/);
  await context.close();
});

test("a plan can be chosen, switched and cancelled, and is remembered", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/subscriptions");
  await page.getByRole("tab", { name: "Yearly" }).click();
  await expect(page.getByRole("row", { name: /^Price/ })).toContainText("₦12,000/Year");

  await page.getByRole("button", { name: "Choose Plan, Standard Plan" }).click();
  await expect(page.getByRole("dialog")).toContainText("Demo only. You won't be charged.");
  await page.getByRole("button", { name: "Confirm Plan" }).click();
  await expect(page.locator("[data-plan=standard]")).toContainText("Current plan");

  await page.reload();
  await expect(page.locator("[data-plan=standard]")).toContainText("Current plan");
  await page.goto("/");
  await expect(page.locator("[data-plan=standard]")).toContainText("Current plan");

  await page.goto("/subscriptions");
  await page.getByRole("button", { name: "Start Free Trial, Premium Plan" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Start Free Trial" }).click();
  await expect(page.locator("[data-plan=premium]")).toContainText("Current plan");
  await expect(page.getByText(/^Current plan/)).toHaveCount(1);

  await page.getByRole("button", { name: "Cancel Plan, Premium Plan" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Cancel Plan" }).click();
  await expect(page.getByText(/^Current plan/)).toHaveCount(0);
});

test("Ask a Question goes to the form", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Ask a Question" }).click();
  await expect(page).toHaveURL(/\/support#contact$/);
  await expect(page.getByRole("form", { name: "Contact support" })).toBeInViewport();
});
