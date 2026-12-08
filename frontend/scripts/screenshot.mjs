/**
 * Screenshots every route of the site for visual QA.
 * Run: node scripts/screenshot.mjs   (expects dev server on :5173)
 * Output: shots/<page>-<device>.png
 */
import { chromium } from "playwright-core";
import { mkdir } from "node:fs/promises";

const BASE = process.env.BASE_URL || "http://localhost:5173";
const OUT = "shots";

const ROUTES = [
  ["home", "/"],
  ["projects", "/projects"],
  ["project-detail", "/projects/project-nynne"],
  ["services", "/services"],
  ["about", "/about"],
  ["contact", "/contact"],
  ["notfound", "/no-such-page"],
];

const DEVICES = [
  ["desktop", { width: 1440, height: 900 }],
  ["mobile", { width: 390, height: 844 }],
];

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ headless: true, channel: "msedge" });

for (const [device, viewport] of DEVICES) {
  const ctx = await browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    userAgent:
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(String(e)));

  for (const [name, route] of ROUTES) {
    // Mobile: only key pages, keeps runtime short
    if (device === "mobile" && !["home", "contact", "project-detail"].includes(name)) continue;
    try {
      await page.goto(BASE + route, { waitUntil: "networkidle", timeout: 30000 });
      // Scroll through the page so lazy-loaded images actually fetch
      await page.evaluate(
        () =>
          new Promise((resolve) => {
            let y = 0;
            const step = () => {
              y += 700;
              window.scrollTo(0, y);
              if (y < document.body.scrollHeight) setTimeout(step, 80);
              else resolve();
            };
            step();
          })
      );
      await page
        .waitForFunction(() => Array.from(document.images).every((i) => i.complete && i.naturalWidth > 0), {
          timeout: 15000,
        })
        .catch(() => console.log("    (some images still incomplete)"));
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(700); // let reveal animations settle
      // Full-page capture can miss lazily-decoded images — force them eager
      await page.evaluate(async () => {
        const imgs = Array.from(document.images);
        imgs.forEach((i) => {
          i.loading = "eager";
        });
        await Promise.all(
          imgs.filter((i) => !i.complete).map((i) => i.decode().catch(() => {}))
        );
      });
      // Force any below-fold reveals visible for the full-page capture
      await page.evaluate(() => {
        document
          .querySelectorAll("[style*='opacity: 0'], [style*='opacity:0']")
          .forEach((el) => (el.style.opacity = "1"));
      });
      await page.waitForTimeout(300);
      const file = `${OUT}/${name}-${device}.png`;
      await page.screenshot({ path: file, fullPage: true });
      console.log(`  ✓ ${file}`);
    } catch (err) {
      console.log(`  ✗ ${name}-${device}: ${err.message.split("\n")[0]}`);
    }
  }
  if (errors.length) console.log(`  [${device}] console errors:\n    ${errors.join("\n    ")}`);
  else console.log(`  [${device}] no console errors`);
  await ctx.close();
}

await browser.close();
console.log("Done.");
