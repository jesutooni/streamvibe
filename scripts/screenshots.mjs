/*
 * Takes the README screenshots: `pnpm screenshots [address]`.
 * Start the site first. They show TMDB images, which may not be kept longer
 * than six months, so run this again before then.
 */
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const address = process.argv[2] ?? "http://localhost:3000";
const folder = "docs/screenshots";

const shots = [
  { name: "home", path: "/", width: 1440 },
  { name: "browse", path: "/browse", width: 1440 },
  { name: "movie", path: "/movie/27205", width: 1440 },
  { name: "search", path: "/search?q=dune", width: 1440 },
  { name: "subscriptions", path: "/subscriptions", width: 1440 },
  { name: "support", path: "/support", width: 1440 },
  { name: "home-mobile", path: "/", width: 390 },
  { name: "browse-mobile", path: "/browse", width: 390 },
  { name: "support-mobile", path: "/support", width: 390 },
];

await mkdir(folder, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });

async function take({ name, path, width }) {
  const page = await browser.newPage({ viewport: { width, height: width < 768 ? 844 : 900 }, reducedMotion: "reduce" });
  await page.goto(address + path, { waitUntil: "networkidle" });
  // The notice that `next dev` shows is not part of the site.
  await page.addStyleTag({ content: "nextjs-portal { display: none }" });
  await page.screenshot({ path: `${folder}/${name}.jpg`, type: "jpeg", quality: 80 });
  await page.close();
}

await Promise.all(shots.map(take));
await browser.close();
