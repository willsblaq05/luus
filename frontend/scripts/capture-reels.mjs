/**
 * Captures the first frame of each Luus Interiors reel by screenshotting
 * the <video> element — reel cover images are often just promo graphics,
 * but the video's first frame shows the actual interior/product content.
 *
 * Run: node scripts/capture-reels.mjs
 */
import { chromium } from "playwright-core";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const OUT = path.resolve("public", "images");
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const REELS = [
  "Dgj7TJWOuIE", // Dec 05 — placemat / hamper
  "Dgj6eueu4Ts", // Dec 05 — fragrance / flask
  "DgfLmvGuhzZ", // Dec 03 — house plant
  "DgehtKoo7oo", // Dec 02 — vase / urn / indoors
  "DgcumF8oLkp", // Dec 02 — planters / vase
  "DgPU18JIuK8", // Nov 27 — cactus / plant
  "DgNDxhnoVkC", // Nov 26 — flower pot / plant
  "DgKDhAIIru5", // Nov 25 — armchair / indoors
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const run = async () => {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch({ headless: true, channel: "msedge" });
  const ctx = await browser.newContext({
    userAgent: UA,
    viewport: { width: 1440, height: 2400 },
    locale: "en-US",
  });
  const page = await ctx.newPage();

  let n = 0;
  for (const code of REELS) {
    let done = false;
    for (let attempt = 1; attempt <= 3 && !done; attempt++) {
      try {
        await page.goto(`https://www.instagram.com/reel/${code}/`, {
          waitUntil: "domcontentloaded",
          timeout: 45000,
        });
        await page.waitForTimeout(3000);

        const video = page.locator("video").first();
        if ((await video.count()) > 0) {
          // Give the video a moment to decode its first frame
          await page
            .waitForFunction(
              () => {
                const v = document.querySelector("video");
                return v && v.readyState >= 2;
              },
              { timeout: 8000 }
            )
            .catch(() => {});
          await sleep(800);
          n += 1;
          const name = `reel-${String(n).padStart(2, "0")}.jpg`;
          await video.screenshot({ path: path.join(OUT, name), type: "jpeg", quality: 90 });
          console.log(`  ✓ ${name} (reel ${code})`);
          done = true;
          continue;
        }

        // Fallback: biggest img on page
        const src = await page.evaluate(() => {
          const c = [];
          document.querySelectorAll("img").forEach((i) => {
            if (i.src.includes("scontent") && i.naturalWidth >= 300) {
              c.push({ src: i.src, w: i.naturalWidth * i.naturalHeight });
            }
          });
          c.sort((a, b) => b.w - a.w);
          return c.length ? c[0].src : null;
        });
        if (!src) throw new Error("no video or image on page");
        const res = await page.request.get(src, { timeout: 30000 });
        if (!res.ok()) throw new Error(`HTTP ${res.status()}`);
        n += 1;
        const name = `reel-${String(n).padStart(2, "0")}.jpg`;
        const fs = await import("node:fs/promises");
        await fs.writeFile(path.join(OUT, name), await res.body());
        console.log(`  ✓ ${name} (img fallback, reel ${code})`);
        done = true;
      } catch (err) {
        console.log(`  ~ ${code} attempt ${attempt}: ${err.message.split("\n")[0]}`);
        await sleep(4000 * attempt);
      }
    }
    if (!done) console.log(`  ✗ ${code} — giving up`);
  }

  await browser.close();
  console.log("\nDone.");
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
