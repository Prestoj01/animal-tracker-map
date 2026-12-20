# Agent notes

Notes from the daily code-improvement agent. Each run adds a dated entry; the
date of the latest entry decides which repo the agent works on next.

## 2026-12-20

Changed:
- Journey replay: screen readers now hear "Replaying the journeys", then "Replay finished" or "Replay stopped", through a hidden status message (`#playback-status`). The play button logic moved from main.ts to `web/src/replayControl.ts`, with tests. If the map can't play (not loaded yet), nothing is announced.
- Animal group headings in the picker ("Big cats", "Birds"…) are now h2 instead of h3. They came straight after the page's h1, so screen-reader heading navigation skipped a level. They look the same.
- Profile panel: it was an `<aside>` with `role="dialog"`, which ARIA doesn't allow, so it is now a `<div>`. Its name ("Lion profile") is set when it opens; before, it pointed at the heading, which isn't there while loading or after a failure, so the dialog had no name then.
- Near me: the group button said "Show the nearest 4" even when only two animals were listed. It now says the real number (up to 4, the map's colour count), and is left out when only one animal is listed.
- Near me: each row's "Show" button now tells screen readers which animal it adds ("Show Snowy owl on the map"); before, all five were just "Show".

Checks: `npm ci`, lint, 219 tests and the build all passed. I served the built site and ran axe-core (from a scratch folder, not added to the repo) in headless Chromium on the map, About page, profile, Compare, Guess the animal, Near me, phone size, the failed-map state and failed data loads, with a stand-in map style in place of OpenFreeMap (which the sandbox can't reach). Axe found the heading and dialog-role problems fixed above and nothing else. I played, stopped and finished a replay with the bald eagle's tracks to check the announcements. No console errors besides the requests I blocked on purpose. The pipeline was not changed.

Ideas for later:
- Phones: with the drawer at peek height, Tab still moves through the animal list hidden below the screen edge. Making the off-screen part `inert` at peek would fix it, but it touches the drawer's layout, so it needs care.
- The `pool: 'vmThreads'` test speed-up is still open; it is a test-config change, so ask first.
- The desktop map-failure message no longer covered the Compare panel in today's check at 1280×800; the idea from 2026-12-08 can probably be dropped unless a tall profile still shows it.

## 2026-12-14

Changed:
- Phones: "Play journeys" now sits centred just above the drawer (at peek height) instead of at the top. On a 390 px-wide phone it was covering the Compare button, not only touching it, and a long legend name (such as African forest elephant) reached it too.
- Compare: when only some animals fail to load, a "Could not load Tiger." line with a "Try again" button now appears under the table. Data that did load is cached, so only the failed animals are fetched again.
- Near me: the "Some animals could not be checked" note now has a "Try again" button.
- Closing the Near me list returns focus to the button that opened it (it went to the page body before). Same for "Stop playing" in Guess the animal.
- Profile panel counts now use English digit grouping (1,358), like the cards and Compare. Before, they followed the browser's language, so a German browser showed 1.358.

Checks: `npm ci`, lint, 213 tests and the build all passed. I served the built site and checked it in headless Chromium at desktop and phone sizes, with a stand-in map style in place of OpenFreeMap (which the sandbox can't reach), and once with the map failing. I blocked one animal's data to see the new retry buttons, used a German locale for the profile counts, and checked where focus lands after closing Near me and the game. No console errors besides the requests I blocked on purpose. The pipeline was not changed.

Ideas for later:
- On desktop the map failure message can still cover part of an open profile or Compare panel (from 2026-12-08).
- The journey replay's progress bar is hidden from screen readers, and the end of a replay isn't announced; a short status message ("Replay finished") would help.
- The `pool: 'vmThreads'` test speed-up is still open; it is a test-config change, so ask first.

## 2026-12-08

Changed:
- Map failure message: it now sits above the profile and Compare panels (in the middle on desktop, a third of the way down on phones) and has a Reload button. The picked animals come back after reloading, because they are in the address. The helpers are in `web/src/mapStatus.ts`.
- Phones: the legend started at the same spot as the Share and Compare buttons, which covered its first animal. It now starts below them.
- Links that open a new tab (profile credits, Movebank study links, the GBIF DOI) now say "(opens in a new tab)" to screen readers, through `web/src/newTabLink.ts`.
- A profile photo that fails to load is removed with its credit, instead of showing a broken image.
- Closing the Compare panel with its button or Escape returns focus to where it was (normally the Compare button).
- "Play journeys" and "Colour tracks by month" only appear once the map has loaded. Before, they appeared even when the map had failed, and Play did nothing.

Checks: `npm ci`, lint, 208 tests and the build all passed. I served the built site and checked it in headless Chromium at desktop and phone sizes, both in its failed-map state and with a stand-in map style served in place of OpenFreeMap (which the sandbox can't reach), so the loaded map was checked too. No console errors besides the blocked tile server. The pipeline was not changed.

Notes on older ideas:
- "Profile photos have no width or height": the photo already has `aspect-ratio: 3 / 2` in CSS, so the panel does not jump. Nothing to do.
- The `pool: 'vmThreads'` test speed-up is still open; it is a test-config change, so ask first.

Ideas for later:
- Phones: the "Play journeys" panel (top right) touches the Compare button when both show on a 390 px-wide screen.
- On desktop the map failure message can cover part of an open profile or Compare panel. It stays readable and the panels scroll, but a spot clear of both would be better.
- Compare: when only some animals fail to load, their column says "Couldn't load" with no way to retry just those.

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
