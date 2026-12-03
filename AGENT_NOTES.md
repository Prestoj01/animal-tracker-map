# Agent notes

Notes from the daily code-improvement agent. Each run adds a dated entry; the
date of the latest entry decides which repo the agent works on next.

## 2026-12-03

Changed:
- Timeline slider: screen readers now hear "All years" at the start instead of "0".
- Data badges on the animal cards: missing sightings or tracks now say ": none yet" to screen readers. Before, they were only dimmed, with a tooltip.
- species.json is now fetched once and shared by the picker, Near me and Guess the animal. The `once()` helper moved from main.ts to `web/src/once.ts`, with tests.
- Near me and Compare: replaced `Math.min(...points)` / `Math.max(...points)` with loops, which no longer overflow the stack on very long lists. This is a guard for future data: today's biggest file has about 2,300 points.
- Share button: "Link copied" is now also announced through a hidden status message (`#share-status`).
- README: listed the lint, test and build checks, plus `ruff check .` for the pipeline.

Checks: `npm ci`, lint, 201 tests and the build all passed, as did ruff and pytest. I served the built site and checked it in headless Chromium at desktop and phone sizes. The OpenFreeMap tiles can't be reached from the agent's sandbox, so the map itself was only checked in its failed state. The sandbox has Node 22, while CI uses the Node 26 in `web/.nvmrc`.

Ideas for later:
- When the map fails to load, the "could not be loaded" message overlaps the Compare panel on desktop. It also offers no "Try again" button.
- Profile photos have no width or height, so the panel jumps when a photo loads.
- Links that open in a new tab (profile credits, About page) don't tell screen readers they do.
- Vitest builds a new jsdom for each of the 23 test files. The `pool: 'vmThreads'` setting could speed up the test run, but it is a test-config change, so check first.
