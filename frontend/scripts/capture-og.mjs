/**
 * Fetches the FULL-RES og:image cover for each Luus Interiors post/reel
 * permalink (grid thumbs are only 360x640 — too small for hero use).
 *
 * Run: node scripts/capture-og.mjs
 */
import { chromium } from "playwright-core";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const PROFILE = "https://www.instagram.com/luusinteriors_/";
const OUT = path.resolve("public", "images");
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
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

  console.log("Opening profile…");
  await page.goto(PROFILE, { waitUntil: "domcontentloaded", timeout: 60000 });

  // Poll until the grid renders (Instagram strips logged-out content after
  // a few seconds, so harvest the moment links appear — never wait fixed).
  let links = [];
  const deadline = Date.now() + 25000;
  while (Date.now() < deadline) {
    await page.waitForTimeout(700);
    links = await page.evaluate(() => {
      const set = new Set();
      document.querySelectorAll('a[href*="/p/"], a[href*="/reel/"]').forEach((a) => {
        const m = (a.getAttribute("href") || "").match(/\/(p|reel)\/([A-Za-z0-9_-]+)/);
        if (m) set.add(`/${m[1]}/${m[2]}`);
      });
      return Array.from(set);
    });
    if (links.length >= 8) break;
  }
  console.log(`Found ${links.length} permalinks`);

  for (const [i, link] of links.entries()) {
    const n = String(i + 1).padStart(2, "0");
    const name = `og-${n}.jpg`;
    let done = false;

    for (let attempt = 1; attempt <= 3 && !done; attempt++) {
      try {
        await page.goto(`https://www.instagram.com${link}`, {
          waitUntil: "domcontentloaded",
          timeout: 45000,
        });
        await page.waitForTimeout(2500);

        const meta = await page.evaluate(() => ({
          img: document.querySelector('meta[property="og:image"]')?.content || null,
          w: document.querySelector('meta[property="og:image:width"]')?.content || "?",
          h: document.querySelector('meta[property="og:image:height"]')?.content || "?",
          title: document.title,
        }));

        if (!meta.img) throw new Error("no og:image meta");

        const res = await page.request.get(meta.img, { timeout: 30000 });
        if (!res.ok()) throw new Error(`HTTP ${res.status()}`);
        const body = await res.body();
        if (body.length < 8000) throw new Error(`too small (${body.length}B)`);
        await writeFile(path.join(OUT, name), body);
        console.log(
          `  ✓ ${name} ${meta.w}x${meta.h} ${Math.round(body.length / 1024)}KB — ${meta.title.slice(0, 70)}`
        );
        done = true;
      } catch (err) {
        console.log(`  ~ ${name} attempt ${attempt}: ${err.message.split("\n")[0]}`);
        await sleep(4000 * attempt);
      }
    }
    if (!done) console.log(`  ✗ ${name} (${link}) — giving up`);
  }

  await browser.close();
  console.log("\nDone.");
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
