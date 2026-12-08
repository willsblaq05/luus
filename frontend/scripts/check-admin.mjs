// Checks the live /admin route.
// Run: node scripts/check-admin.mjs
import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL || "https://luus-frontend.vercel.app";

const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

const errors = [];
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
page.on("pageerror", (e) => errors.push(String(e)));

const resp = await page.goto(`${BASE}/admin`, {
  waitUntil: "networkidle",
  timeout: 60000,
});
await page.waitForTimeout(1500);

const h1 = await page.locator("h1").first().innerText().catch(() => null);
const hasPassword = await page.locator('input[type="password"]').count();
await page.screenshot({ path: "shots/_live-admin.png" });

console.log(JSON.stringify({
  httpStatus: resp?.status(),
  url: page.url(),
  h1,
  passwordInput: hasPassword,
  consoleErrors: errors.slice(0, 5),
}, null, 2));

await browser.close();
