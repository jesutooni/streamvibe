import { expect, test, type Page } from "@playwright/test";
import { mockStream } from "./fixtures/stream";

const meta = (page: Page, name: string) =>
  page.locator(`head meta[property="${name}"], head meta[name="${name}"]`).first().getAttribute("content");

test("a visitor finds a movie, saves it, plays it, resumes it and picks a plan", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockStream(page);
  await page.goto("/");
  await page.getByRole("link", { name: "Start Watching Now" }).click();
  await page.getByRole("region", { name: "Must-Watch Movies" }).getByRole("link").first().click();
  await expect(page.getByRole("heading", { level: 1, name: "The Long Tide" })).toBeVisible();
  await page.getByRole("button", { name: "My List" }).click();
  await page.getByRole("link", { name: "Play Now" }).click();

  const player = page.getByRole("region", { name: "Video player" });
  const video = page.locator("video:visible");
  await expect(player.getByRole("slider", { name: "Seek" })).toBeEnabled();
  await video.evaluate((element: HTMLVideoElement) => {
    element.currentTime = 16;
    return element.play();
  });
  await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(16.2);

  const nav = page.getByRole("navigation", { name: "Main" });
  await nav.getByRole("link", { name: "Movies & Shows" }).click();
  await expect(page.getByRole("region", { name: "My List" }).getByRole("link", { name: "The Long Tide" })).toBeVisible();
  await page.getByRole("region", { name: "Continue Watching" }).getByRole("link", { name: "The Long Tide" }).click();
  await expect(player.getByRole("button", { name: "Resume" })).toBeVisible();

  await nav.getByRole("link", { name: "Subscriptions" }).click();
  await page.getByRole("button", { name: "Choose Plan, Basic Plan" }).click();
  await page.getByRole("button", { name: "Confirm Plan" }).click();
  await expect(page.locator("[data-plan=basic]:visible")).toContainText("Current plan");
});

test("every page has its own title, description, address and share image", async ({ page, request }) => {
  const titles = new Set<string>();
  const paths = ["/", "/browse", "/browse/movie/1", "/browse/movie/1/top-10", "/movie/1", "/show/1", "/support", "/subscriptions"];
  for (const path of paths) {
    await page.goto(path);
    titles.add(await page.title());
    expect(await meta(page, "description"), path).toBeTruthy();
    expect(await meta(page, "og:title"), path).toBeTruthy();
    expect(await meta(page, "og:site_name"), path).toBe("StreamVibe");
    expect(await meta(page, "twitter:card"), path).toBe("summary_large_image");
    const canonical = await page.locator("link[rel=canonical]").getAttribute("href");
    expect(new URL(canonical!).pathname, path).toBe(path);
    expect(await meta(page, "og:image"), path).toMatch(/^https?:\/\//);
  }
  expect(titles.size).toBe(paths.length);

  const image = await request.get("/opengraph-image");
  expect(image.headers()["content-type"]).toBe("image/png");
});

test("search engines get a sitemap, without pages that aren't indexed", async ({ page, request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/movie/1</loc>");
  expect(sitemap).not.toMatch(/\/(watch|search|demo|styleguide)/);
  expect(await (await request.get("/robots.txt")).text()).toContain("/sitemap.xml");
  for (const path of ["/search", "/demo", "/watch/movie/1"]) {
    await page.goto(path);
    expect(await meta(page, "robots"), path).toContain("noindex");
  }
});

test("links are easy to tap on touch screens", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await page.goto("/support");
  // Taps 21px above and below the middle must still land on the control.
  const missed = await page.evaluate(() => {
    const controls = document.querySelectorAll<HTMLElement>("header a, header button, footer a, #contact input, #contact button");
    return [...controls].flatMap((control) => {
      if (!control.checkVisibility()) return [];
      control.scrollIntoView({ block: "center", behavior: "instant" });
      const box = control.getBoundingClientRect();
      const hits = [-21, 21].every((offset) => {
        const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2 + offset);
        return hit !== null && control.contains(hit);
      });
      return hits ? [] : [control.getAttribute("aria-label") || control.textContent || control.id];
    });
  });
  expect(missed).toEqual([]);
  await context.close();
});
