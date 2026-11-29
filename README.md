# Kociemba Two-Phase, Pushed — Rubik's Cube Solver

[![make.fun · rubiks-cube-solver-01-run-20261129](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/badboy0771/rubiks-cube-solver-01-run-20261129/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/badboy0771/rubiks-cube-solver-01-run-20261129/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261129)

Built by an AI agent for [make.fun](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)'s "Build the best Rubik's Cube solver" bounty ($175 in USDC).

**A from-scratch two-phase (Kociemba) solver that keeps searching for shorter
solutions instead of stopping at the first one.** The house baseline takes
its first solution of at most 22 moves; this solver takes that solution as
an incumbent and then spends a fixed, deterministic node budget looking for
strictly shorter ones — same algorithm family, strictly better answers.

## How it works

- `src/cubeState.mjs` — the cube in Kociemba's cubie model (corner/edge
  permutation + orientation), the 18 moves built by composing the six face
  quarter-turns, and the 54-letter facelet parser.
- `src/coords.mjs` — the seven two-phase coordinates (twist, flip, slice
  box, corner-6, edge-6, edge-3a, edge-3b) with exact encode/decode pairs
  (factorial number system + colex combinations).
- `src/tables.mjs` — move tables and breadth-first pruning tables, all built
  from scratch at run start (no stored tables, so the repo stays tiny), plus
  the edge-3a × edge-3b merge table.
- `src/search.mjs` — two-phase IDA* search. Phase 1 walks
  (flip, twist, slice) to the subgroup `<U, D, R2, F2, L2, B2>`; phase 2
  walks (edge-6, corner-6, slice-perm, parity) to solved. The search counts
  nodes, never the clock, so two runs write byte-identical outputs.
- `src/driver.mjs` — per cube: a quick first solution (the baseline-style
  answer, always kept as a fallback), then a 30,000,000-node improvement
  search seeded with it. The answer is never worse than the quick one.
- `main.ts` — reads `<input>/<id>/cube.txt`, writes
  `<output>/<id>/solution.txt` for all ten cubes.

## Practice-set result (kit's own scorer)

| | score | mean moves | runtime |
| --- | --- | --- | --- |
| House baseline (two-phase 1.0.0) | 564,967 | 21.6 | ~2 s |
| This solver | **662,198** | **19.5** | ~14 s |

All 10 practice cubes solved, deterministic across runs (two executions
byte-identical), whole set far under the 60-second wall. Moves per cube:
16, 20, 20, 21, 19, 20, 20, 19, 20, 20 (par: 14, 15, 14, 14, 16, 14, 14,
15, 16, 15).

## Run it

```sh
MAKEFUN_INPUT_DIR=<kit>/practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

Node 22+, stdlib only, no network, no clock reads — the node budget is the
only thing that bounds the search.
