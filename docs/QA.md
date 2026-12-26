# High Elf Archer · 1.6.1

79 unit tests include independent ownership, migration of knight-only saves and history, and animation coverage for both skins. `npm run test:wardrobe` exercises both purchases in separate offline browser contexts. The second starts with Goblin Slayer already equipped, then verifies the purchase, portrait, history and skill display for High Elf Archer while retaining the knight's outfit. Set `RECORD_SKIN=1` to capture both moves from the actual game canvas.

# Wardrobe · 1.6.0

The 76 unit tests cover legacy progress, invalid wardrobe imports, storage failure, one-time pricing, history snapshots and the new animation cells. After building offline, run `npm run test:wardrobe` for a clean Chrome session with a synthetic balance. The test checks the disabled unlock button, keyboard isolation, free preview, one-time spend, persistence, reverting and re-equipping at zero balance, the roster crop, combat HUD, special, typing, rewards and history. It captures 1920 × 1080, 1366 × 768 and 1280 × 720.

# Ultimate close-ups · 1.5.1

There are 70 unit tests including four checks for the six unique close-ups per hero and their eye and light anchors. The hero suite captures the lift, signature pose, release and contact. It checks that input continues and the health bar stays steady through the cut-in. The art inspector test selects all four skills, seeks the timeline, tests replay and switches to the empowered title. [In-game montage](shots/specials.webp).

# Combat verification · 1.5.0

The 66 automated tests include easy and normal chapter pacing with counters, blocked keys, charge reset, the damage frontier, Python line boundaries, and lethal hits without a running renderer. The offline hero suite checks all four special names, HP before and after impact, uninterrupted input, and pause during the knight's close-up. Adventure and relaxed runs have separate expectations for mistakes. The chapter fixture uses short lines so the scrolling and manual indentation checks precede the second special.

The browser suite captures the special at three desktop sizes. The visual suite checks the 100-combo upgrade and reduced effects. The tests use isolated browser profiles and accelerated clocks.

# Phase 2 verification

The 1.4.0 release uses Windows, Node 24, the locked npm dependencies, Python 3.12 with NumPy and headless Chrome. The game and inspector each have an independent offline build. The new artwork was regenerated before verification.

| Check | Coverage |
| --- | --- |
| `npm run format:check`, `npm run lint` | Application, tests, drawing scripts and packers |
| `npm run test` | 50 existing tests plus 11 sprite checks, including all 536 frame slots, ground contact, borders, frame ranges, duplicate drawings within clips and stable sword and boot contact throughout the knight’s idle animation, enemy idle size and foot stability |
| `npm run build` and `npm run offline` | Strict TypeScript, two relative-path pages and two standalone HTML files. Vite removes two misplaced third-party Zod annotations and emits warnings. |
| `npm run test:browser` | 1920×1080, 1366×768, 1280×720, rapid input, fixed typing geometry, one canvas per battle |
| `npm run test:heroes` | Four playable heroes, attacks, selection, persistence and shared rewards |
| `npm run test:chapter` | All ten encounters, manual and automatic indentation, error correction, pause, blur, timed defeat, retry, relaxed victory, saved progress and JSON round trip |
| `npm run test:art` | 56 clips, frame selection, wraparound, speed, playback, transparent grid, the hero palette lineup, knight scale and ground alignment at three viewport sizes, all 12 bestiary links and loaded sheets with network offline |
| `npm run test:visuals` | Matched screenshots including the goblin and elite, live 100-combo ultimate, reduced-motion canvas stability and rapid input. The late-stage fixture lives in an isolated browser context. |
| `python scripts/validate.py` | All 63 bundled examples parsed and produced expected output |

The [visual review](VISUAL_CHANGES.md) documents the refinements. The browser checks use Chrome on Windows. Other browser engines, physical key latency, high-DPI displays and user testing with learners remain unverified.

# Archived Phase 1 verification

## Results

Verified on Windows using Node 24, a local npm 10 CLI, Python 3.12 with NumPy and Playwright driving installed headless Chrome. The repository was empty at inspection. No push or public deployment was performed.

| Check | Result |
| --- | --- |
| npm install | Dependencies installed and lockfile generated |
| npm run typecheck | Passed, including application and test code |
| npm run lint and npm run format:check | Passed |
| npm run test | 50 passing tests in four files |
| npm run build | Passed with relative asset URLs |
| npm run offline | Self-contained HTML generated and opened directly in Chrome |
| npm run test:heroes | Four victories, keyboard and mouse selection, shared progression, persistent selection and per-session portraits |
| python scripts/validate.py | All 63 bundled programs parsed and produced their expected output |
| npm run test:browser | Passed at 1920×1080, 1366×768 and 1280×720 |
| npm run test:chapter | Passed all ten encounters and JSON round trip |

The site suite serves local production assets through Playwright's request routing at a simulated repository subpath. The offline suite uses a real file URL. No browser console errors or uncaught page exceptions were recorded by either final suite. Vite logs two non-fatal third-party Zod comment annotation warnings. The warnings do not prevent output generation.

## What was checked

The engine tests cover correct and incorrect input, case, correction, repeated keys, modifiers and composition filtering, whitespace, auto-indent, Tab, elapsed active time, rates, combo thresholds, duplicate credit, damage releases and ultimate triggers. Progress tests cover schema validation, persistence, distinct language totals, XP carry, highest score, stage transitions and defeat. Pacing simulations cover all stages at 12 WPM on easy with one correction every 18 characters, 25 WPM on normal with one every 30 and stage one at 15 WPM on normal.

The layout suite uses browser keyboard events and checks that the typing panel's bounding box does not move under attack. It checks one canvas per battle, the typed prefix, Python mode, screen height and console exceptions. The chapter suite covers multiline custom practice, scrolling, paste suppression, manual and automatic indentation, focus loss via a blur event, pause, simulated elapsed time, death, retry, ten relaxed victories, advancement within a long custom passage, reload, settings, export, reset and import. Some timestamps are accelerated for test coverage. Screenshot speeds are synthetic test values.

## Hero selection in v1.1

The new hero suite plays a first-stage victory with each of the four heroes. It checks the mouse, keyboard selection, number entry in custom exercises, matching HUD and victory portraits, shared XP and gold, persistent selection and the order of history portraits. A separate upgrade check completed stage one in the original v1.0 HTML file, replaced a test copy at the same path with the new build, and confirmed the existing save and settings were unchanged after choosing the archer. Original sessions acquired knight as their default hero.

The browser suite checks the preparation panel for overflow at all three sizes. The offline chapter suite uses the mage for Python, the dwarf for defeat and retry, and the archer for the ten-stage run. The revised portraits keep faces centered in the HUD. The hammer impact now holds at the enemy before recovery.

## Review changes

The review led to stronger separation between the crest and wordmark, more legible Python text, stable space highlighting, line-aligned auto-scroll and an inert battle interface underneath dialogs. The stage-ten cooldown increased from 20 to 24 seconds after a simulated 25 WPM player ran out of HP. A full rerun passed.

## Limits

The browser runs cover Chrome on Windows and desktop keyboard input. They do not measure physical key-to-photon latency, validate all native IMEs or replace live trials with beginners. Firefox, Safari, touch-only play and a hosted GitHub Pages deployment were not tested. The player uses a browser-specific local save. Moving the offline file can change the effective storage location. Use JSON export for portability.
