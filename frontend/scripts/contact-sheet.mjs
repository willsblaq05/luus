/** Renders a labeled contact sheet of public/images/*.jpg for review.
 * Run: node scripts/contact-sheet.mjs  → contact-sheet.png
 */
import { chromium } from "playwright-core";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const DIR = path.resolve(process.argv[3] || path.resolve("public", "images"));
const filter = process.argv[2] || ""; // optional filename prefix filter, e.g. "og-"
const files = (await readdir(DIR))
  .filter((f) => f.toLowerCase().endsWith(".jpg"))
  .filter((f) => f.toLowerCase().includes(filter.toLowerCase()))
  .sort();

const cells = [];
for (const f of files) {
  const buf = await readFile(path.join(DIR, f));
  const uri = `data:image/jpeg;base64,${buf.toString("base64")}`;
  cells.push(`
    <figure>
      <img src="${uri}" data-name="${f}" />
      <figcaption>${f}</figcaption>
    </figure>`);
}

const OUT_PNG = `sheet-${Date.now()}.png`;
const NONCE = String(Date.now()).slice(-6);
const html = `<!doctype html><html><head><meta charset="utf-8">
<style>
  body { margin:0; background:#222; font:13px system-ui; color:#fff; }
  h1 { padding:12px 16px; margin:0; font-size:16px; }
  .grid { display:grid; grid-template-columns:repeat(6,1fr); gap:8px; padding:0 12px 12px; }
  figure { margin:0; background:#333; border:1px solid #555; }
  img { width:100%; height:190px; object-fit:contain; background:#111; display:block; }
  figcaption { padding:4px 6px; font-weight:600; color:#ffd27f; }
</style></head><body>
<h1>${files.length} images — nonce ${NONCE}</h1>
<div class="grid">${cells.join("")}</div>
<script>
  document.querySelectorAll("img[data-name]").forEach((img) => {
    const cap = img.nextElementSibling;
    const apply = () => {
      cap.textContent = img.dataset.name + " — " + img.naturalWidth + "x" + img.naturalHeight;
    };
    img.complete ? apply() : img.addEventListener("load", apply);
  });
</script>
</body></html>`;

const browser = await chromium.launch({ headless: true, channel: "msedge" });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.setContent(html, { waitUntil: "load" });
await page.waitForTimeout(500);
await page.screenshot({ path: OUT_PNG, fullPage: true });
await browser.close();
console.log(`${OUT_PNG} written (${files.length} images, nonce ${NONCE})`);
