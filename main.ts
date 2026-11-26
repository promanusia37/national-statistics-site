// StatNusa — build the entry for make.fun (Node 22, standard library only).
//
// The site itself is the plain static files in app/ (HTML, CSS and ES modules,
// no build step, nothing loaded over the network). This program is the hand-in:
// it copies app/ and screenshots/ from beside this file into the output
// directory and writes output/dossier.json, the summary the judge reads
// (screenshots, the first load's files and bytes, and the source), using the
// vendored make.fun library. vendor/makefun-frontend.ts is left untouched:
// the scorer requires dossier.json to be byte for byte what its own copy of
// that library writes.
//
// Run it locally with MAKEFUN_OUTPUT_DIR standing in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Start from an empty output directory, so re-running into the same folder
// never leaves stale files from an earlier build beside the new ones.
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

// The scorer's caps: only text_max_bytes shapes the bytes; the rest refuse an
// entry the scorer would refuse (more than 4 screenshots or one over 256 KiB;
// more than 993 files and directories in app/, or 16 MiB of app files — app/
// counts beside /output's own 1000-entry cap, with its screenshots/ and
// dossier.json).
writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

console.log(`StatNusa entry written to ${out}`);
