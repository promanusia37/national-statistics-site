// StatNusa entrypoint (Node 22, standard library only).
//
// Post-open revision (27 Nov 2026): this file was rewritten in a fresh
// session that started after the competition opened; the hand-in logic is
// unchanged. The site itself is plain static files in app/ (index.html,
// CSS, ES modules and data modules — no build step, no network requests).
// This program hands it in: it copies app/ and screenshots/ from beside
// this file into the output directory and writes output/dossier.json, the
// summary the judge reads (screenshots, first-load files and bytes, and
// the site's source), built with the vendored make.fun library.
//
// The grader runs this program twice in a fresh container with no network:
// the repository is read-only at /bot and the output goes to /output. When
// run outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });

const shots = join(here, "screenshots");
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(shots)) cpSync(shots, join(out, "screenshots"), { recursive: true });

// Caps mirror the sealed scorer's gate: at most 4 screenshots of 256 KiB,
// at most 993 files / 16 MiB under app/, dossier text capped at 160 KiB.
writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
