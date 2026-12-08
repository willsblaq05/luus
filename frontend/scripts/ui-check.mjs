/** UI audit: console/network errors, images, headings, contrast, overflow,
 * landmarks, accessible names, form validation, keyboard focus.
 * Run: BASE_URL=http://localhost:5174 node scripts/ui-check.mjs
 */
import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL || "http://localhost:5174";
const DESKTOP = { width: 1440, height: 900 };
const MOBILE = { width: 390, height: 844 };

const routes = [
  "/",
  "/projects",
  "/projects/project-nynne",
  "/projects/project-cf",
  "/services",
  "/about",
  "/contact",
  "/definitely-missing",
];

// ---------- in-page audit (runs inside the browser) ----------
function pageAudit() {
  const issues = [];
  const push = (type, detail) => issues.push({ type, ...detail });

  const vis = (el) => {
    const s = getComputedStyle(el);
    return s.display !== "none" && s.visibility !== "hidden" && s.opacity !== "0";
  };

  // -- images
  document.querySelectorAll("img").forEach((img) => {
    if (!img.hasAttribute("alt"))
      push("img-no-alt", { src: (img.getAttribute("src") || "").slice(0, 80) });
    if (img.complete && img.naturalWidth === 0 && img.getAttribute("src"))
      push("img-broken", { src: (img.currentSrc || img.src).slice(0, 120) });
  });

  // -- headings
  const heads = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].filter(vis);
  const h1s = heads.filter((h) => h.tagName === "H1");
  if (h1s.length !== 1)
    push("h1-count", { count: h1s.length, texts: h1s.map((h) => h.textContent.trim().slice(0, 40)) });
  let prev = 0;
  heads.forEach((h) => {
    const lvl = +h.tagName[1];
    if (prev && lvl > prev + 1)
      push("heading-skip", { from: prev, to: lvl, text: h.textContent.trim().slice(0, 40) });
    prev = lvl;
  });

  // -- horizontal overflow
  const doc = document.documentElement;
  const overflowPx = doc.scrollWidth - doc.clientWidth;
  if (overflowPx > 2) {
    const culprits = [...document.querySelectorAll("body *")]
      .filter((el) => {
        const r = el.getBoundingClientRect();
        return (
          r.width > 0 &&
          r.right > doc.clientWidth + 2 &&
          getComputedStyle(el).position !== "fixed"
        );
      })
      .slice(0, 5)
      .map((el) => {
        const cls =
          typeof el.className === "string" ? el.className.split(" ")[0] : "";
        return el.tagName.toLowerCase() + (cls ? "." + cls : "");
      });
    push("page-overflow", { px: overflowPx, culprits });
  }

  // -- accessible names
  document.querySelectorAll("a[href],button,input,select,textarea").forEach((el) => {
    if (!vis(el)) return;
    const label =
      (el.id && document.querySelector(`label[for="${el.id}"]`)) || null;
    const name = (
      el.getAttribute("aria-label") ||
      el.textContent?.trim() ||
      label?.textContent?.trim() ||
      (el instanceof HTMLInputElement ? el.value : "") ||
      el.getAttribute("title") ||
      ""
    ).trim();
    if (!name)
      push("no-accessible-name", {
        html: el.outerHTML.slice(0, 90),
      });
  });

  // -- duplicate ids
  const idCount = {};
  document.querySelectorAll("[id]").forEach((el) => {
    idCount[el.id] = (idCount[el.id] || 0) + 1;
  });
  Object.entries(idCount)
    .filter(([, c]) => c > 1)
    .forEach(([id]) => push("duplicate-id", { id }));

  // -- landmarks & title
  ["header", "nav", "main", "footer"].forEach((t) => {
    if (!document.querySelector(t)) push("missing-landmark", { tag: t });
  });
  if (!document.title.trim()) push("missing-title", {});

  // -- colour contrast (WCAG AA)
  const parse = (str) => {
    const m = str.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(",").map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const lum = ([r, g, b]) => {
    const f = (v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const ratio = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
    return (x + 0.05) / (y + 0.05);
  };
  const effectiveBg = (el) => {
    let node = el;
    while (node && node !== document.documentElement) {
      const s = getComputedStyle(node);
      const c = parse(s.backgroundColor);
      if (c && c.a >= 0.85) return [c.r, c.g, c.b];
      if (s.backgroundImage && s.backgroundImage !== "none") return null; // unknown
      if (s.position === "fixed") return null; // overlay — underlying bg unknowable
      node = node.parentElement;
    }
    const body = parse(getComputedStyle(document.body).backgroundColor);
    return body && body.a >= 0.85 ? [body.r, body.g, body.b] : [255, 255, 255];
  };

  [...document.querySelectorAll("body *")].forEach((el) => {
    if (!vis(el)) return;
    const hasText = [...el.childNodes].some(
      (n) => n.nodeType === 3 && n.textContent.trim()
    );
    if (!hasText) return;
    const cs = getComputedStyle(el);
    const fg = parse(cs.color);
    const bg = effectiveBg(el);
    if (!fg || !bg) return;
    // blend semi-transparent text over background
    const over = [
      fg.a * fg.r + (1 - fg.a) * bg[0],
      fg.a * fg.g + (1 - fg.a) * bg[1],
      fg.a * fg.b + (1 - fg.a) * bg[2],
    ];
    const cr = ratio(over, bg);
    const fs = parseFloat(cs.fontSize);
    const fw = parseInt(cs.fontWeight) || 400;
    const large = fs >= 24 || (fs >= 18.66 && fw >= 700);
    const need = large ? 3 : 4.5;
    if (cr < need)
      push("contrast", {
        text: el.textContent.trim().slice(0, 48),
        ratio: +cr.toFixed(2),
        need,
        color: cs.color,
        size: fs,
      });
  });

  // -- mobile tap targets (< 24px)
  const isNarrow = window.innerWidth <= 480;
  if (isNarrow) {
    document.querySelectorAll("a[href],button").forEach((el) => {
      if (!vis(el)) return;
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && (r.height < 24 || r.width < 24))
        push("tap-target", {
          text: (el.textContent || el.getAttribute("aria-label") || "")
            .trim()
            .slice(0, 30),
          w: Math.round(r.width),
          h: Math.round(r.height),
        });
    });
  }

  return issues;
}

// ---------- runner ----------
const browser = await chromium.launch({ headless: true, channel: "msedge" });
let total = 0;
const byType = {};

for (const [label, viewport] of [
  ["desktop", DESKTOP],
  ["mobile", MOBILE],
]) {
  const ctx = await browser.newContext({ viewport });
  for (const route of routes) {
    const page = await ctx.newPage();
    const consoleErrors = [];
    const failed = [];
    let issues = [];
    page.on("console", (m) => {
      if (m.type() === "error") consoleErrors.push(m.text());
    });
    page.on("pageerror", (e) => consoleErrors.push(String(e)));
    page.on("response", (r) => {
      if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`);
    });

    try {
      await page.goto(BASE + route, {
        waitUntil: "networkidle",
        timeout: 30000,
      });
      // settle reveals + force images loaded
      await page.evaluate(async () => {
        window.scrollTo(0, 0);
        const imgs = Array.from(document.images);
        imgs.forEach((i) => (i.loading = "eager"));
        await Promise.all(
          imgs.filter((i) => !i.complete).map((i) => i.decode().catch(() => {}))
        );
      });
      await page.waitForTimeout(700);

      issues = await page.evaluate(pageAudit);

      // keyboard: first Tab should land on a visible focus style
      await page.keyboard.press("Tab");
      const focus = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return { ok: false, tag: "body" };
        const s = getComputedStyle(el);
        const outlined =
          s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0;
        const shadowed = s.boxShadow && s.boxShadow !== "none";
        return {
          ok: outlined || shadowed,
          tag: el.tagName.toLowerCase(),
          name: (el.textContent || el.getAttribute("aria-label") || "")
            .trim()
            .slice(0, 30),
        };
      });
      if (!focus.ok)
        issues.push({ type: "focus-not-visible", ...focus });

      // contact page: form validation behaviour
      if (route === "/contact") {
        const form = await page.evaluate(() => {
          const f = document.querySelector("form");
          if (!f) return { found: false };
          f.requestSubmit();
          const firstInvalid = f.querySelector(":invalid");
          return {
            found: true,
            blocksEmpty: !!firstInvalid,
            firstInvalid: firstInvalid ? firstInvalid.id || firstInvalid.name : null,
          };
        });
        if (!form.found) issues.push({ type: "form-missing" });
        else if (!form.blocksEmpty)
          issues.push({ type: "form-allows-empty" });
        else if (form.firstInvalid !== "name")
          issues.push({ type: "form-first-invalid", field: form.firstInvalid });

        // fill valid data -> submit -> success state (popup may or may not open)
        await page.fill("#name", "QA Test");
        await page.fill("#email", "qa@example.com");
        await page.fill("#brief", "Automated validation check.");
        await page.click('button[type="submit"]');
        await page.waitForTimeout(800);
        const success = await page
          .locator('[role="status"]')
          .count()
          .then((c) => c > 0);
        if (!success) issues.push({ type: "form-success-state-missing" });
        for (const p of page.context().pages().slice(1)) await p.close();
      }
    } catch (e) {
      issues.push({ type: "navigation-failed", error: String(e).slice(0, 140) });
    }

    for (const e of consoleErrors) issues.push({ type: "console-error", text: e.slice(0, 140) });
    for (const f of failed) issues.push({ type: "http-error", text: f.slice(0, 140) });

    const key = `${label} ${route}`;
    if (issues.length === 0) {
      console.log(`  ✓ ${key}`);
    } else {
      console.log(`  ✗ ${key}  (${issues.length})`);
      for (const i of issues) {
        console.log(`      - ${i.type} ${JSON.stringify(i).slice(0, 160)}`);
        byType[i.type] = (byType[i.type] || 0) + 1;
        total++;
      }
    }
    await page.close();
  }
  await ctx.close();
}

await browser.close();

console.log("\n--- summary ---");
if (total === 0) console.log("All checks passed.");
else {
  for (const [t, c] of Object.entries(byType).sort((a, b) => b[1] - a[1]))
    console.log(`  ${t}: ${c}`);
  console.log(`  TOTAL: ${total}`);
}
