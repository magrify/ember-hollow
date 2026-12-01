// Ember Hollow hand-in program (Node 22, standard library only).
//
// The game lives in this directory's game/ folder: plain static files a
// desktop browser loads fully offline (game/index.html plus its ES modules,
// no library, no network request). A castaway survives three nights in a
// hollow: gathering wood, stone and berries by day, watching health and
// hunger, building a campfire, palisade walls and a lean-to shelter, and
// holding off the wolves that hunt after dark.
//
// This program hands the entry in. It copies game/ and screenshots/ from
// beside this file into the output directory and writes dossier.json there
// with buildDossier from vendor/makefun-game.ts, under the scorer's caps.
// The four JPEG screenshots in screenshots/ are real renders of the game
// in a browser, staged with the ?shot= scenes in game/src/shots.js; the
// first by name is the cover.
//
// The hand-in verifies itself before it exits: a missing screenshots
// folder used to pass silently and hand in a dossier with no cover, so
// the copy is now counted and an empty one fails the run out loud.
//
// Play it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}
const shotCount = readdirSync(join(out, 'screenshots')).filter((name) => name.endsWith('.jpg')).length;
if (shotCount === 0) {
  throw new Error('hand-in copied no screenshots: screenshots/ is missing or holds no .jpg files');
}

const dossierPath = join(out, 'dossier.json');
writeFileSync(
  dossierPath,
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
console.log(`Ember Hollow hand-in: ${shotCount} screenshots, dossier.json ${statSync(dossierPath).size} bytes in ${out}`);
