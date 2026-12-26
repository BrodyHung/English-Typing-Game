# Architecture

## Data flow

```text
keyboard
  -> typing/input.ts        DOM filters and default prevention
  -> stores/game.ts         lifecycle and active time
  -> game/combat.ts         damage, encounters and release boundaries
       -> typing/engine.ts  pure grading, frontier, clock and rates
  -> Zustand state          React HUD, typing area, statistics and menus
  -> Cue[]                  Phaser forest and actor choreography
  -> services/save.ts       validated local JSON at settlement or settings changes
```

The scene is a consumer. It never decides game state. A React interval updates the active clock display and checks incoming damage every 60 ms. The store also checks deadlines before grading input. A run ID guards delayed result navigation and keys React's battle subtree. The Phaser host disconnects its resize observer and destroys the game on unmount. The camera owns shake and the text panel is a sibling outside the canvas.

## Directory map

| Path | Responsibility |
| --- | --- |
| `src/main.tsx` | Single application bootstrap, focus and keyboard handling |
| `src/typing/` | Browser key adapter, scoring and elapsed time |
| `src/game/` | Combat state, events, Phaser host and ForestScene |
| `src/data/` | Balance, stages, exercise decks and language libraries |
| `src/stores/` | Zustand session state, menus, progression settlement |
| `src/services/` | Zod save schema, localStorage and import validation |
| `src/components/`, `src/screens/`, `src/styles/` | React presentation, custom SVG symbols and layout |
| `art/`, `src/assets/` | Original sheets and runtime atlases, portraits and scenery |
| `tests/`, `scripts/`, `docs/` | Deterministic tests, builds, Playwright checks and project notes |

## Persistence

The key is `typebound-v1`. The optional wardrobe has its own version 1 schema. Earlier saves default to a locked skin and each prior history entry defaults to its original portrait. The three states are locked, owned and equipped. Knight and archer own independent entries. The v1.6.1 parser defaults missing sylvan ownership to locked and maps the former slayer history flag to the art field. A history appearance must belong to its recorded hero. Equipping in preparation writes ownership and gold together before publishing the state. Failed writes leave both untouched. A run freezes the visual identifier separately from the four playable hero IDs. Version 1 validates nonnegative counters, stage bounds, unlocked-score consistency, current XP, settings, language-specific totals, error maps and up to 100 history rows. Corrupt or unavailable browser storage falls back to a playable in-memory save and surfaces a warning. A failed import leaves the current data intact. Import replacement and reset require confirmation. The last selected custom text exists only in the running page. An unfinished battle cannot be restored after a reload.

## Extending the project

**Exercises.** Add English entries to the matching collection in `src/data/english/index.ts`. Sentences are also drawn from the paragraph library. Python lessons use a topic row with code, Traditional Chinese explanation, space-separated concepts and printed output. IDs derive from one-based topic and row indices, so append new entries to preserve existing IDs. The NumPy and image topics supply the import prefix. Difficulty is assigned by topic and row. Run the validation script and library tests. Decks draw without replacement and prevent adjacent repetition across reshuffles.

**Enemies.** Extend `species` in the stage data, register a left-facing atlas with five animation clips, add the portrait to `Art.tsx`, load the sheet in `ForestScene.preload` and define its scale, windup and attack path. Add a stage using the new species. Test the idle silhouette, feet, health bar, telegraph, hit and death at all supported viewports.

**Art pipeline.** `src/assets/clips.json` supplies the frame dimensions, foot anchor, packing order and counts to the Node drawing scripts and the runtime. `src/game/atlas.ts` calculates contiguous frame ranges for both Phaser and the independent React inspector. `src/game/landscape.ts` places five depth layers and `src/game/impact.ts` draws hit effects. The Vite build has two HTML entry points. The offline packer builds each entry separately and inlines its assets. Neither the inspector nor its timers run in the game.

**Chapters.** The initial data and scene are intentionally single-chapter. To add another, introduce a chapter record with a stable key, scene factory, translated title and ordered stage list. Move the fixed stage 5 and 10 flags to the records, replace the forest labels and 10-stage HUD denominator, then route the scene host through the factory. Version the save, migrate the existing scores to the first chapter and test locked transitions. Keep exercise decks independent of chapter IDs.

**Heroes.** Define roster order, labels, scale and accent in `src/data/heroes.ts`. Draw the nine clips with `scripts/assets.mjs` and register the atlas in `src/game/atlas.ts` and the portrait in `Art.tsx`. Align projectile origins and melee timing in the scene and `heroEffects.ts`. HeroPicker selects a default before a run. The store locks this choice during combat. The v1 save schema accepts an additional hero ID at the top level and on each history entry. Missing IDs default to the only original hero, knight. Unknown IDs fail validation. Changing heroes leaves balance, practice and progression alone.
