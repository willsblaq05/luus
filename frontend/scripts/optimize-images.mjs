// Converts every slot image in public/images/*.jpg to WebP (quality 80).
// og-cover.jpg is skipped — social crawlers prefer jpg/png for og:image.
// Run: node scripts/optimize-images.mjs
import { readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const DIR = join(process.cwd(), "public", "images");
const SKIP = new Set(["og-cover.jpg"]);

const files = (await readdir(DIR)).filter(
  (f) => f.toLowerCase().endsWith(".jpg") && !SKIP.has(f)
);

let before = 0;
let after = 0;
for (const f of files) {
  const src = join(DIR, f);
  const out = src.replace(/\.jpg$/i, ".webp");
  const b = (await stat(src)).size;
  await sharp(src).webp({ quality: 80, effort: 4 }).toFile(out);
  const a = (await stat(out)).size;
  before += b;
  after += a;
  console.log(
    `${f.padEnd(28)} ${(b / 1024).toFixed(0).padStart(5)} KB -> ${(a / 1024).toFixed(0).padStart(5)} KB  (${Math.round((1 - a / b) * 100)}% smaller)`
  );
}
console.log(
  `\n${files.length} images: ${(before / 1024 / 1024).toFixed(2)} MB -> ${(after / 1024 / 1024).toFixed(2)} MB (${Math.round((1 - after / before) * 100)}% smaller)`
);
