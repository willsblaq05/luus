/**
 * Private, interference-proof copy of capture-reels-frames.mjs.
 *
 * Why this exists: concurrent runs of the shared script were overwriting each
 * other's output (element-screenshot results clobbering clean canvas frames).
 * This copy (a) can't be clobbered by edits to the shared script and (b) writes
 * into a STAGING folder (_frames) instead of public/images, so parallel runs
 * racing on rf-*.jpg in public/images can't touch these.
 *
 * Method: PLAY the video and grab each target timestamp via
 * requestVideoFrameCallback as playback crosses it, drawing into a canvas and
 * exporting JPEG data URLs. Pure pixels — no DOM compositing, so login-modal
 * backdrops, IG headers and page bleed can never contaminate a frame.
 *
 * Run: node scripts/capture-frames-final.mjs
 */
import { chromium } from "playwright-core";
import { mkdir, writeFile, readdir, unlink } from "node:fs/promises";
import path from "node:path";

const OUT = path.resolve("_frames");
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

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

// Runs in-page: PLAY the video and grab each target timestamp via
// requestVideoFrameCallback as playback crosses it, drawing into a canvas and
// exporting JPEG data URLs. Pure pixels — no DOM compositing.
// Playing (vs paused seek + draw) is deliberate: a paused video often never
// presents the seeked frame, so drawImage returns a stale compositor frame.
const grabFrames = (times) =>
  new Promise((resolve, reject) => {
    const v = document.querySelector("video");
    if (!v) return reject(new Error("no video"));
    const c = document.createElement("canvas");
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    const ctx = c.getContext("2d");
    const targets = [...times].sort((a, b) => a - b);
    const out = [];
    let idx = 0;
    let settled = false;
    let guard = 0;

    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(guard);
      try {
        v.pause();
      } catch {}
      resolve(out);
    };

    const tryGrab = () => {
      if (settled || idx >= targets.length) return;
      if (v.currentTime < targets[idx] - 0.03) return; // not there yet
      const t = targets[idx++];
      try {
        ctx.drawImage(v, 0, 0, c.width, c.height);
        out.push({ t, at: v.currentTime, data: c.toDataURL("image/jpeg", 0.92) });
      } catch (err) {
        settled = true;
        return reject(err);
      }
      if (idx >= targets.length) finish();
    };

    const loop = () => {
      if (settled) return;
      tryGrab();
      if (settled) return;
      if (typeof v.requestVideoFrameCallback === "function") {
        v.requestVideoFrameCallback(loop);
      } else {
        setTimeout(loop, 60);
      }
    };

    const start = () => {
      v.muted = true;
      const p = v.play();
      if (p && p.catch) p.catch(() => {});
      loop();
    };

    // Rewind to 0 first so early targets aren't already missed.
    v.pause();
    let started = false;
    const go = () => {
      if (started) return;
      started = true;
      start();
    };
    v.addEventListener("seeked", go, { once: true });
    try {
      v.currentTime = 0;
    } catch {}
    setTimeout(go, 800);

    guard = setTimeout(finish, (v.duration || 60) * 1000 + 20000);
    v.addEventListener("ended", finish, { once: true });
  });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const run = async () => {
  await mkdir(OUT, { recursive: true });
  // Start from a clean staging dir so stale frames can't fake a good result.
  for (const f of await readdir(OUT)) {
    if (f.startsWith("rf-")) await unlink(path.join(OUT, f)).catch(() => {});
  }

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

        const info = await page.evaluate(() => {
          const v = document.querySelector("video");
          return { w: v.videoWidth, h: v.videoHeight, dur: v.duration };
        });
        console.log(
          `${label} (${code}): ${info.w}x${info.h}, dur ${info.dur?.toFixed(1)}s`
        );

        const times = [0.15, info.dur * 0.45, info.dur * 0.8]
          .filter((t) => Number.isFinite(t) && t < info.dur - 0.1)
          .map((t) => Math.round(t * 10) / 10);

        const frames = await page.evaluate(grabFrames, times);
        for (const f of frames) {
          n += 1;
          const name = `rf-${label}-${String(f.t).replace(".", "_")}s.jpg`;
          const b64 = f.data.slice(f.data.indexOf(",") + 1);
          await writeFile(path.join(OUT, name), Buffer.from(b64, "base64"));
          const drift =
            Math.abs(f.at - f.t) > 0.25 ? ` (STALLED at ${f.at?.toFixed(1)}s)` : "";
          console.log(`  ✓ ${name}${drift}`);
          got += 1;
        }
      } catch (err) {
        console.log(`  ~ ${label} attempt ${attempt}: ${err.message.split("\n")[0]}`);
        await sleep(3000 * attempt);
      }
    }
    if (got === 0) console.log(`  ✗ ${label} (${code}) — giving up`);
  }

  await browser.close();
  console.log(`\nDone: ${n} frames → ${OUT}`);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
