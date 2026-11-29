// Per-cube driver: quick first solution, then a node-budgeted improvement
// search seeded with it. The answer is always at least as good as the quick
// one, so a cube is never left worse than the baseline-style search leaves
// it — and never left unsolved when the quick search found a solution.
//
// Budget policy (all node counts, never wall time, so the run is fully
// deterministic): a fixed node budget per cube. The quick search is cheap
// (tens of milliseconds); the improvement search spends the budget looking
// for strictly shorter solutions. If the improvement search exhausts its
// budget before finding anything, the quick answer stands.

import { startCoords } from './tables.mjs';
import { solveBest, solveFirst } from './search.mjs';

// Nodes spent improving one cube. Tuned so ten cubes plus table building
// stay far under the 60-second wall on one CPU.
export const NODES_PER_CUBE = 30000000;

// First-solution ceiling; raised only if a cube has no solution under it.
const CEILINGS = [22, 24, 26, 28];

export function solveCube(state) {
  const start = startCoords(state);
  let quick = null;
  for (const ceiling of CEILINGS) {
    const r = solveFirst(start, ceiling);
    if (r.moves !== null) {
      quick = r.moves;
      break;
    }
  }
  if (quick === null) return null;
  const improved = solveBest(start, 22, NODES_PER_CUBE, quick);
  if (improved.moves !== null && improved.moves.length < quick.length) return improved.moves;
  return quick;
}

