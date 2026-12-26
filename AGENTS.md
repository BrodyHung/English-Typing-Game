# Working on TYPEBOUND

## Product principles

- The typing cursor is the highest-priority feedback. Accept input synchronously. Never tie acceptance, score, damage or the session clock to animation frames, asset loading or hit-stop.
- Keep the interface in Traditional Chinese. Use English identifiers and code comments. Retain the original medieval pixel-art identity, local assets and nearest-neighbor scaling.
- Keep stage progression independent of exercise selection. Both adventure and relaxed play earn XP, gold and unlocks.
- Keep the four heroes equally effective. The selected hero determines the poses, attack effects and portraits. Verify all four using `npm run test:heroes` after building the offline edition.
- Maintain one keyboard listener, one Phaser instance per active run and distinct English and Python lifetime statistics.
- Keep the client silent, offline-capable and compatible with relative-path static hosting. Avoid accounts, telemetry and external runtime services. Treat all custom input as text and never execute it.
- Keep Phase 1 focused on Emerald Forest. Expand scope only on user request. Never publish or push to the main branch without explicit permission.

## Code conventions

Use strict TypeScript. Keep grading in `src/typing/`, deterministic combat in `src/game/combat.ts`, visual effects in Phaser and menus or text in React. Use Zustand selectors for frequently updated UI. Change numeric tuning in `src/data/balance` and `src/data/stages`. Preserve the damage frontier when editing typing behavior.

Save changes require validation, versioning and an explicit migration or a tested graceful fallback. Avoid serializing exercise text, input history or identifying data. Keep the generated art sources, packing script and runtime assets together. Record sources and licenses in `docs/ASSETS.md`.

## Verification

Run `npm run format:check`, `npm run lint`, `npm run test` and `npm run build`. For interface or input changes run `npm run test:browser` and inspect 1920×1080, 1366×768 and 1280×720. Also build `npm run offline` before `npm run test:chapter`. Verify a multiline snippet, correction, focus loss, fast typing, single-instance cleanup, normal defeat and relaxed victory. Use `python scripts/validate.py` for bundled lesson changes. This developer-only tool runs the trusted examples in the repository and must never accept imported or user-provided code.
