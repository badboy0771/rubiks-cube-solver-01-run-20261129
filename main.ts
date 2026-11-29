// Entry point: node /bot/main.ts (Node 22, stdlib only, no network).
//
// Reads every instance under MAKEFUN_INPUT_DIR (default /input): each
// <id>/cube.txt holds one scrambled cube as a 54-letter facelet string.
// Writes <id>/solution.txt under MAKEFUN_OUTPUT_DIR (default /output): the
// solving moves separated by spaces, one line, at most 1024 bytes.
// The whole set shares one run; the solver budgets work by node counts, so
// two executions write the same bytes.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { moveName, stateFromFacelets } from './src/cubeState.mjs';
import { initTables } from './src/tables.mjs';
import { solveCube } from './src/driver.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

initTables();
for (const id of readdirSync(I).sort()) {
  const state = stateFromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (state === null) throw new Error(`${id}/cube.txt names no cube`);
  const moves = solveCube(state);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + '\n');
}

