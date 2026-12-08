import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const envFiles = [".env.production.local", ".env.local", ".env.production", ".env"];
let siteUrl = process.env.VITE_SITE_URL || "";

if (!siteUrl) {
  for (const file of envFiles) {
    if (!existsSync(file)) continue;
    const contents = readFileSync(file, "utf8");
    const match = contents.match(/^\s*VITE_SITE_URL\s*=\s*(["']?)(.*?)\1\s*$/m);
    if (match?.[2]) {
      siteUrl = match[2].trim();
      break;
    }
  }
}

if (!siteUrl || siteUrl.includes("your-domain.example")) {
  console.warn("VITE_SITE_URL is not configured; built SEO files keep the example domain.");
  process.exit(0);
}

siteUrl = siteUrl.replace(/\/+$/, "");
for (const file of ["index.html", "robots.txt", "sitemap.xml"]) {
  const filePath = resolve("dist", file);
  if (!existsSync(filePath)) continue;
  const contents = readFileSync(filePath, "utf8");
  writeFileSync(filePath, contents.replaceAll("https://luusinteriors.example", siteUrl), "utf8");
}
