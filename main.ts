// Aurora Courier — Night Mail Run: make.fun entry builder (Node 22, no dependencies).
//
// Copies the playable game and its screenshots into the output directory,
// then writes the dossier with the vendored make.fun library so the scorer
// can verify that what was handed in is exactly what buildDossier reads back.
//
//   node main.ts
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The game itself is static files under game/ (index.html + ES modules +
// one stylesheet, zero network requests). Screenshots are deterministic
// renders of the real game via ?shot=cover|cockpit|coast|landing, 1280x480.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const GAME_NAME = 'Aurora Courier — Night Mail Run';
const BOUNTY = 'best-flight-game-20261220-1200';
const COURSES = 10;
const TOTAL_RINGS = 145;
const ENTRY_NAME = 'Aurora Courier — Night Mail Run: 10 courses, 145 rings, chase + cockpit, tower radio';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(ENTRY_NAME);
  console.log(`${GAME_NAME} (${BOUNTY})`);
  console.log(`  ${COURSES} courses, ${TOTAL_RINGS} rings, chase + cockpit cameras, 4 screenshots`);
  console.log(`  dossier.json written (${dossier.length} bytes) to ${out}`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
