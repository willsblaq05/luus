// Loads the live site in Edge and verifies project cards render.
// Run: node scripts/verify-live.mjs
import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL || "https://luus-frontend.vercel.app";

const browser = await chromium.launch({
  channel: "msedge",
  headless: true,
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

const errors = [];
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
page.on("pageerror", (e) => errors.push(String(e)));

await page.goto(BASE, { waitUntil: "networkidle", timeout: 60000 });

// Project cards on the homepage
await page.waitForTimeout(1500);
const cards = await page.locator('a[href*="/work/"], a[href*="/project"]').count();
const headings = await page.locator("h2, h3").allInnerTexts();

// Scroll to trigger lazy content, then screenshot
await page.evaluate(() => window.scrollBy(0, 1200));
await page.waitForTimeout(800);
await page.screenshot({ path: "shots/_live-home.png", fullPage: false });

console.log(JSON.stringify({
  url: page.url(),
  projectCardLinks: cards,
  sampleHeadings: headings.slice(0, 12),
  consoleErrors: errors.slice(0, 5),
}, null, 2));

await browser.close();
