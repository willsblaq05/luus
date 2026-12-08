/**
 * Extracts FULL-RES (1080x1920) frames from each Luus Interiors reel by:
 *   1. loading the reel page, 2. enlarging the <video> element via CSS to its
 *   native size, 3. seeking to several timestamps, 4. screenshotting the
 *   element. Reels are before/after transformations, so multiple timestamps
 *   yield distinct scenes (before AND after).
 *
 * Run: node scripts/capture-reels-hd.mjs
 */
import { chromium } from "playwright-core";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const OUT = path.resolve("public", "images");
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// (code, label) — the 10 reels; the 2 /p/ permalinks are promo graphics.
const REELS = [
  ["DM7gO9BNMO9", "salon"],
  ["DCGfILItDAf", "living"],
  ["C73Z3uHtQwP", "hallway"],
  ["Dgj6eueu4Ts", "shopping"],
  ["DgfLmvGuhzZ", "olive"],
  ["DgehtKoo7oo", "vases"],
  ["DgcumF8oLkp", "vases2"],
  ["DgPU18JIuK8", "bamboo"],
  ["DgNDxhnoVkC", "plants"],
  ["DgKDhAIIru5", "armchair"],
];

const ENLARGE_CSS = `
  video {
    width: 1080px !important;
    height: 1920px !important;
    max-width: none !important;
    max-height: none !important;
    object-fit: cover !important;
    transform: none !important;
    position: static !important;
    opacity: 1 !important;
  }
`;

const seekTo = async (page, video, t) => {
  await video.evaluate(
    (v, target) =>
      new Promise((resolve) => {
        const done = () => {
          v.removeEventListener("seeked", done);
          resolve();
        };
        v.pause();
        v.addEventListener("seeked", done);
        v.currentTime = target;
        setTimeout(done, 6000); // safety
      }),
    t
  );
  await sleep(350); // let the frame paint
};

const run = async () => {
  await mkdir(OUT, { recursive: true });
  const browser = await chromium.launch({ headless: true, channel: "msedge" });
  const ctx = await browser.newContext({
    userAgent: UA,
    viewport: { width: 1440, height: 2400 },
    locale: "en-US",
    deviceScaleFactor: 1,
  });
  const page = await ctx.newPage();

  let n = 0;
  for (const [code, label] of REELS) {
    let got = 0;
    for (let attempt = 1; attempt <= 3 && got === 0; attempt++) {
      try {
        await page.goto(`https://www.instagram.com/reel/${code}/`, {
          waitUntil: "domcontentloaded",
          timeout: 45000,
        });
        await page.waitForFunction(
          () => {
            const v = document.querySelector("video");
            return v && v.readyState >= 2 && v.videoWidth > 0;
          },
          { timeout: 15000 }
        );

        const video = page.locator("video").first();
        await page.addStyleTag({ content: ENLARGE_CSS });
        await sleep(400);

        const info = await video.evaluate((v) => ({
          w: v.videoWidth,
          h: v.videoHeight,
          dur: v.duration,
          box: (() => {
            const r = v.getBoundingClientRect();
            return { w: Math.round(r.width), h: Math.round(r.height) };
          })(),
        }));
        console.log(
          `${label} (${code}): source ${info.w}x${info.h}, dur ${info.dur?.toFixed(1)}s, box ${info.box.w}x${info.box.h}`
        );

        // Timestamps spread across the reel (before → after)
        const times = [0.15, info.dur * 0.35, info.dur * 0.7]
          .filter((t) => Number.isFinite(t) && t < info.dur - 0.1)
          .map((t) => Math.round(t * 10) / 10);

        for (const t of times) {
          await seekTo(page, video, t);
          n += 1;
          const name = `hd-${label}-${String(t).replace(".", "_")}s.jpg`;
          await video.screenshot({
            path: path.join(OUT, name),
            type: "jpeg",
            quality: 92,
          });
          console.log(`  ✓ ${name}`);
          got += 1;
        }
      } catch (err) {
        console.log(`  ~ ${label} attempt ${attempt}: ${err.message.split("\n")[0]}`);
        await sleep(5000 * attempt);
      }
    }
    if (got === 0) console.log(`  ✗ ${label} (${code}) — giving up`);
  }

  await browser.close();
  console.log(`\nDone: ${n} HD frames.`);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
