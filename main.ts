// Bargain Beacon — a Black Friday deal finder, handed in as a static site.
// main.ts copies app/ and screenshots/ from beside this file to /output and
// writes /output/dossier.json with the vendored make.fun library, exactly as
// the kit's starter does. Outside the grader, MAKEFUN_OUTPUT_DIR stands in
// for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The site itself is plain static files under app/ (index.html, one CSS
// file, ES modules, no build step, no network requests) and the deals are
// data in app/deals.js, each checked at its store on 28 Nov 2026.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

if (!existsSync(join(here, "app", "index.html"))) {
  throw new Error("app/index.html is missing: this program hands in the app/ beside it");
}
if (!existsSync(join(here, "screenshots"))) {
  throw new Error("screenshots/ is missing: put 3 or 4 screenshots of the site there first");
}

mkdirSync(out, { recursive: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });

writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
