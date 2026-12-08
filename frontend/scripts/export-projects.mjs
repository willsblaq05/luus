// Transpiles src/data/projects.ts â†’ backend/seed_data.json (seed source).
// Run: node scripts/export-projects.mjs
import { buildSync } from "esbuild";
import { writeFileSync } from "node:fs";

buildSync({
  entryPoints: ["src/data/projects.ts"],
  bundle: true,
  format: "cjs",
  platform: "node",
  outfile: "../backend/.seed-projects.cjs",
  logLevel: "error",
});

const { projects } = await import("../../backend/.seed-projects.cjs");
writeFileSync(
  "../backend/seed_data.json",
  JSON.stringify({ projects }, null, 2) + "\n"
);
console.log(`exported ${projects.length} projects â†’ backend/seed_data.json`);


