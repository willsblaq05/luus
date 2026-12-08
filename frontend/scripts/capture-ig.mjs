/**
 * Downloads public images from the Luus Interiors Instagram profile
 * (@luusinteriors_) into public/images/.
 *
 * Strategy (Instagram strips logged-out content ~4-8s after load, and
 * per-page navigation is flaky):
 *   1. Harvest ALL images from the profile grid in one page load (fast).
 *   2. Visit each permalink, capture the biggest image within ~2s.
 *   3. Retry on DNS/network errors; skip duplicate source URLs.
 *
 * Run: node scripts/capture-ig.mjs   (requires playwright-core + Edge)
 */
import { chromium } from "playwright-core";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const PROFILE = "https://www.instagram.com/luusinteriors_/";
const OUT = path.resolve("public", "images");
const MAX_POSTS = 16;
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function download(page, url, name, seen) {
  if (seen.has(url)) return false;
  // Skip files already captured in a previous run
  try {
    const stat = await import("node:fs/promises").then((fs) =>
      fs.stat(path.join(OUT, name))
    );
    if (stat.size > 5000) {
      seen.add(url);
      console.log(`  = ${name} (exists, skipped)`);
      return true;
    }
  } catch {
    /* not downloaded yet */
  }
  let lastErr;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await page.request.get(url, { timeout: 30000 });
      if (!res.ok()) throw new Error(`HTTP ${res.status()}`);
      const body = await res.body();
      if (body.length < 5000) throw new Error(`too small (${body.length}B)`);
      await writeFile(path.join(OUT, name), body);
      seen.add(url);
      console.log(`  ✓ ${name} (${Math.round(body.length / 1024)}KB)`);
      return true;
    } catch (err) {
      lastErr = err;
      if (attempt < 3) await sleep(4000 * attempt);
    }
  }
  console.log(`  ✗ ${name} — ${lastErr.message.split("\n")[0]}`);
  return false;
}

const run = async () => {
  await mkdir(OUT, { recursive: true });

  const browser = await chromium.launch({
    headless: true,
    channel: "msedge",
  });
  const context = await browser.newContext({ userAgent: UA, viewport: { width: 1440, height: 2400 }, locale: "en-US" });
  const page = await context.newPage();
  const seen = new Set();
  let savedCount = 0;

  // ── 1. Profile grid ──
  console.log("Opening profile…");
  await page.goto(PROFILE, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(4000);

  const gridUrls = await page.evaluate(() =>
    Array.from(new Set(
      Array.from(document.querySelectorAll("img"))
        .map((i) => i.src)
        .filter((s) => s.includes("scontent"))
    ))
  );
  console.log(`Grid: ${gridUrls.length} images found`);

  let gi = 0;
  for (const url of gridUrls) {
    gi += 1;
    const name = `grid-${String(gi).padStart(2, "0")}.jpg`;
    if (await download(page, url, name, seen)) savedCount += 1;
  }

  // ── 2. Permalinks (post + reel) ──
  const links = await page.evaluate(() => {
    const set = new Set();
    document.querySelectorAll('a[href*="/p/"], a[href*="/reel/"]').forEach((a) => {
      const m = (a.getAttribute("href") || "").match(/\/(p|reel)\/([A-Za-z0-9_-]+)/);
      if (m) set.add(`/${m[1]}/${m[2]}`);
    });
    return Array.from(set);
  });
  console.log(`Found ${links.length} permalinks`);

  for (const [i, link] of links.slice(0, MAX_POSTS).entries()) {
    const name = `post-${String(i + 1).padStart(2, "0")}.jpg`;
    let done = false;
    for (let attempt = 1; attempt <= 3 && !done; attempt++) {
      try {
        await page.goto(`https://www.instagram.com${link}`, {
          waitUntil: "domcontentloaded",
          timeout: 45000,
        });
        // Capture EARLY — content gets stripped within seconds
        await page.waitForTimeout(2200);

        const src = await page.evaluate(() => {
          const c = [];
          document.querySelectorAll("img").forEach((i) => {
            if (i.src.includes("scontent") && i.naturalWidth >= 300) {
              c.push({ src: i.src, w: i.naturalWidth * i.naturalHeight });
            }
          });
          document.querySelectorAll("video").forEach((v) => {
            if (v.poster && v.poster.includes("scontent")) {
              c.push({ src: v.poster, w: 1080 * 1920 });
            }
          });
          c.sort((a, b) => b.w - a.w);
          return c.length ? c[0].src : null;
        });

        if (!src) throw new Error("no image on page");
        done = await download(page, src, name, seen);
        if (done) savedCount += 1;
      } catch (err) {
        console.log(`  ~ ${name} attempt ${attempt}: ${err.message.split("\n")[0]}`);
        await sleep(5000 * attempt);
      }
    }
    if (!done) console.log(`  ✗ ${name} — giving up`);
  }

  await browser.close();
  console.log(`\nDone: ${savedCount} images saved to public/images/`);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
