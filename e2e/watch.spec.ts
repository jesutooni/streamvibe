import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { FILM_SECONDS, mockStream, STREAM_HOSTS } from "./fixtures/stream";

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockStream(page);
});

const player = (page: Page) => page.getByRole("region", { name: "Video player" });
const video = (page: Page) => page.locator("video:visible");
const time = (page: Page) => video(page).evaluate((element: HTMLVideoElement) => element.currentTime);
const isPaused = (page: Page) => video(page).evaluate((element: HTMLVideoElement) => element.paused);

/** Opens a page and waits until the film is playing. */
async function play(page: Page, path: string) {
  await page.goto(path);
  await expect(player(page).getByRole("slider", { name: "Seek" })).toBeEnabled();
  if (await isPaused(page)) await page.keyboard.press("k");
  await expect.poll(() => time(page)).toBeGreaterThan(0.2);
}

async function seekTo(page: Page, seconds: number) {
  await video(page).evaluate((element: HTMLVideoElement, to) => {
    element.currentTime = to;
  }, seconds);
}

for (const width of [320, 390, 768, 1024, 1440, 1920]) {
  test(`watch pages fit the screen at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/watch/show/1/1/1");
    const fullscreen = player(page).getByRole("button", { name: "Fullscreen" });
    await expect(fullscreen).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
    const [button, frame] = [(await fullscreen.boundingBox())!, (await player(page).boundingBox())!];
    expect(button.x + button.width).toBeLessThanOrEqual(frame.x + frame.width);
  });
}

for (const width of [390, 1440]) {
  test(`the player has no accessibility violations at ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await play(page, "/watch/show/1/1/1");
    await page.keyboard.press("k");
    const scan = async (state: string) => {
      await page.waitForTimeout(250);
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })), state).toEqual([]);
    };
    await scan("paused");
    await player(page).getByRole("button", { name: "Settings" }).click();
    await scan("settings");
    await page.keyboard.press("Escape");
    await player(page).getByRole("button", { name: "Episodes" }).click();
    await scan("episodes");
  });
}

test("details lead to the player, which names the demo film and isn't indexed", async ({ page }) => {
  await page.goto("/movie/1");
  await page.getByRole("link", { name: "Play Now" }).click();
  await expect(page).toHaveURL(/\/watch\/movie\/1$/);
  await expect(page.getByRole("heading", { level: 1, name: "The Long Tide" })).toBeVisible();
  await expect(player(page).getByText(/^Demo playback: .+ \(CC BY, Blender Foundation\)$/)).toBeVisible();
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
  await expect.poll(() => time(page)).toBeGreaterThan(0.2);
});

test("keyboard shortcuts control playback", async ({ page }) => {
  await play(page, "/watch/movie/1");
  await page.keyboard.press("Space");
  expect(await isPaused(page)).toBe(true);
  await seekTo(page, 20);
  await page.keyboard.press("l");
  await expect.poll(() => time(page)).toBe(30);
  await page.keyboard.press("ArrowLeft");
  await expect.poll(() => time(page)).toBe(20);

  await page.keyboard.press("m");
  await expect(player(page).getByRole("button", { name: "Unmute" })).toBeVisible();
  await page.keyboard.press("ArrowUp");
  await expect(player(page).getByRole("slider", { name: "Volume" })).toHaveValue("0.1");

  await page.keyboard.press("f");
  await expect(player(page).getByRole("button", { name: "Exit fullscreen" })).toBeVisible();
  await player(page).getByRole("button", { name: "Settings" }).click();
  await expect(page.getByRole("menu")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menu")).toBeHidden();
  await expect(player(page).getByRole("button", { name: "Settings" })).toBeFocused();
  await page.keyboard.press("f");
  await expect(player(page).getByRole("button", { name: "Fullscreen", exact: true })).toBeVisible();

  // Letters typed elsewhere must not reach the player.
  await page.getByRole("button", { name: "Search" }).click();
  await page.keyboard.type("km");
  expect(await isPaused(page)).toBe(true);
});

test("the seek bar jumps by five seconds with arrows, and follows a click", async ({ page }) => {
  await play(page, "/watch/movie/1");
  await page.keyboard.press("k");
  await seekTo(page, 10);
  const seek = player(page).getByRole("slider", { name: "Seek" });
  await seek.focus();
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => time(page)).toBe(15);
  await expect(seek).toHaveAttribute("aria-valuetext", /^0:15 of 0:4\d$/);
  const box = (await seek.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect.poll(async () => Math.abs((await time(page)) - FILM_SECONDS / 2)).toBeLessThan(1.5);
});

test("quality, speed and subtitles can be changed", async ({ page }) => {
  await play(page, "/watch/movie/1");
  const settings = player(page).getByRole("button", { name: "Settings" });
  await settings.click();
  await page.getByRole("menuitemradio", { name: "360p", exact: true }).click();
  await settings.click();
  await expect(page.getByRole("menuitemradio", { name: "360p", exact: true })).toBeChecked();
  await page.getByRole("menuitemradio", { name: "1.5x" }).click();
  expect(await video(page).evaluate((element: HTMLVideoElement) => element.playbackRate)).toBe(1.5);

  const shown = () =>
    video(page).evaluate((element: HTMLVideoElement) => [...element.textTracks].some((track) => track.mode === "showing"));
  expect(await shown()).toBe(false);
  await player(page).getByRole("button", { name: "Subtitles" }).click();
  await expect.poll(shown).toBe(true);
});

test("controls hide during playback, but not while paused or focused", async ({ page }) => {
  await play(page, "/watch/movie/1");
  const controls = page.getByTestId("player-controls");
  await expect(controls).toHaveAttribute("data-visible", "false", { timeout: 6000 });
  await page.keyboard.press("k");
  await expect(controls).toHaveAttribute("data-visible", "true");
  await page.waitForTimeout(3500);
  await expect(controls).toHaveAttribute("data-visible", "true");
  await page.keyboard.press("k");
  await page.keyboard.press("Tab");
  await page.waitForTimeout(3500);
  await expect(controls).toHaveAttribute("data-visible", "true");
});

test("progress is saved, listed on Browse, and offered on return", async ({ page }) => {
  await play(page, "/watch/movie/1");
  await seekTo(page, 16);
  await page.waitForTimeout(500);
  // A client-side navigation, so the player is hidden rather than unloaded.
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Movies & Shows" }).click();
  const row = page.getByRole("region", { name: "Continue Watching" });
  await expect(row.getByText("1min left")).toBeVisible();
  // The hidden page must not keep playing.
  expect(await page.evaluate(() => [...document.querySelectorAll("video")].every((element) => element.paused))).toBe(true);

  await page.reload();
  await row.getByRole("link", { name: "The Long Tide" }).click();
  await expect(player(page).getByText(/^You stopped at 0:1\d$/)).toBeVisible();
  await player(page).getByRole("button", { name: "Resume" }).click();
  await expect.poll(() => time(page)).toBeGreaterThan(16);

  await page.goBack();
  await page.goForward();
  await expect(player(page).getByRole("button", { name: "Start Over" })).toBeVisible();

  await page.goto("/browse");
  await row.getByRole("button", { name: "Remove The Long Tide from Continue Watching" }).click();
  await expect(row).toHaveCount(0);
});

test("the next episode starts after a countdown that can be cancelled", async ({ page }) => {
  await play(page, "/watch/show/1/1/1");
  await seekTo(page, FILM_SECONDS - 1);
  await expect(player(page).getByText("S1 E2 · Sample Episode 2")).toBeVisible();
  await player(page).getByRole("button", { name: "Cancel" }).click();
  await expect(player(page).getByRole("button", { name: "Replay" })).toBeVisible();
  await expect(page).toHaveURL(/\/1\/1$/);

  await page.reload();
  await play(page, "/watch/show/1/1/1");
  await seekTo(page, FILM_SECONDS - 1);
  await expect(page).toHaveURL(/\/watch\/show\/1\/1\/2$/, { timeout: 15_000 });
  await expect(page.getByText("S1 E2 · Sample Episode 2").first()).toBeVisible();

  // Finishing episode 1 moves the show on to episode 2.
  await page.goto("/show/1");
  await expect(page.getByRole("link", { name: "Play Now" })).toHaveAttribute("href", "/watch/show/1/1/2");
});

test("the last episode of a season leads to the next season, and the final one to nothing", async ({ page }) => {
  await page.goto("/watch/show/1/1/4");
  await expect(player(page).getByRole("button", { name: "Next episode: S2 E1" })).toBeVisible();
  await page.goto("/watch/show/1/2/3");
  await expect(player(page).getByRole("button", { name: "Fullscreen" })).toBeVisible();
  await expect(player(page).getByRole("button", { name: /^Next episode/ })).toHaveCount(0);
});

test("the episode drawer switches episode and returns focus", async ({ page }) => {
  await play(page, "/watch/show/1/1/1");
  const button = player(page).getByRole("button", { name: "Episodes" });
  await button.click();
  const drawer = page.getByRole("dialog", { name: "Episodes" });
  // Nothing from the page may show through the drawer.
  const covered = await drawer.evaluate((element) => {
    const { left, right, top } = element.getBoundingClientRect();
    return element.contains(document.elementFromPoint((left + right) / 2 + 80, top + 50));
  });
  expect(covered).toBe(true);
  await expect(drawer.getByRole("link", { name: /Sample Episode 1/ })).toHaveAttribute("aria-current", "true");
  await page.keyboard.press("Escape");
  await expect(button).toBeFocused();

  await button.click();
  await drawer.getByLabel("Season").selectOption("Season 2");
  await expect(drawer.getByRole("link")).toHaveCount(3);
  await drawer.getByRole("link", { name: /Sample Episode 2/ }).click();
  await expect(page).toHaveURL(/\/watch\/show\/1\/2\/2$/);
});

test("a failed stream can be retried", async ({ page }) => {
  await page.route(STREAM_HOSTS, (route) => route.fulfill({ status: 404 }));
  await page.goto("/watch/movie/1");
  await expect(player(page).getByRole("alert")).toContainText("couldn't be loaded", { timeout: 15_000 });
  await page.unroute(STREAM_HOSTS);
  await mockStream(page);
  await player(page).getByRole("button", { name: "Try again" }).click();
  await expect(player(page).getByRole("slider", { name: "Seek" })).toBeEnabled();
});

test("a show starts at its first episode, and unknown episodes are a 404", async ({ page }) => {
  await page.goto("/watch/show/1");
  await expect(page).toHaveURL(/\/watch\/show\/1\/1\/1$/);
  for (const path of ["/watch/movie/999999", "/watch/show/1/9/1", "/watch/show/1/1/99", "/watch/show/1/01/1", "/watch/show/x/1/1"]) {
    expect((await page.goto(path))?.status(), path).toBe(404);
  }
});
