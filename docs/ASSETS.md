# Asset register

## Emerald Forest soundtrack

OpenAI Sound generated two original instrumental tracks from text descriptions for TYPEBOUND. No reference recordings, game audio or third-party samples were supplied. No separate redistribution license is specified. `src/components/Music.tsx` imports only the two MP3 files. Vite emits relative URLs for the site and embeds both tracks in the standalone game. The WAV files stay outside the builds.

| Title | Listening copies | Arrangement |
| --- | --- | --- |
| 林間慢步 | [WAV](../music/exports/01-Sunlit-Trail.wav) · [MP3](../music/exports/01-Sunlit-Trail.mp3) | Plucked strings and wooden flute for the title and menus |
| 山丘上的第一顆星 | [WAV](../music/exports/02-First-Star.wav) · [MP3](../music/exports/02-First-Star.mp3) | Piano and bowed strings for adventure and relaxed practice |

Each edit keeps the first minute of the recording, with gain adjustment and a short fade over the final decay. The stereo WAV files use 48 kHz, 16-bit PCM. The MP3 files were encoded from the WAV edits using LAME at VBR quality 2.

## High Elf Archer · 1.6.1

The built-in image generator adapted the two user-supplied references ending in `0502dcee-5c9f-468c-99b7-a8d3c2a0402f.png` and `868eec60-bded-41bb-ad23-dde727f466f8.png`. Typebound's archer, archer close-ups and existing stride sheet supplied the layout and scale. The supplied character and reference rights remain with their owners. No redistribution license for the reference art was supplied. No game sprites were downloaded.

| Source | Runtime use |
| --- | --- |
| `art/sylvan.png` and `art/sylvan-stride.png` | Six key poses, eight walking drawings, articulated bow, cape and hair. `scripts/art/sylvan.mjs` and `scripts/art/heroes.mjs` build `sylvan.png`, `sylvan-portrait.png` and the last row of `selection.png` via `npm run assets`. |
| `art/sylvan-special.png` | Six close-ups. `scripts/art/specials.mjs` builds `sylvan-special.png` and eye and arrow anchors in `special.json`. |
| `src/game/heroEffects.ts` and `src/game/special.ts` | Green and gold arrow trails and leaf effects rendered locally by Phaser. |

## Knight wardrobe · 1.6.0

The Goblin Slayer skin adapts the character reference supplied with this request (clipboard image ending in `d310a061-682e-4928-ba3f-e71e599906b7.png`). The built-in image generator used it and the project's original knight sheets to produce four new transparent masters. No external game sprites were downloaded. The reference and character rights remain with their respective owners. No additional distribution license was supplied.

| Source | Runtime use |
| --- | --- |
| `art/slayer-blue.png`, `art/slayer-motion.png`, `art/slayer-stride.png` | Twelve stance drawings and eight footfalls, packed into `slayer.png`, `slayer-portrait.png` and the fifth row of `selection.png` |
| `art/slayer-special.png` | Six close-ups packed into `slayer-special.png` with eye and blade anchors in `special.json` |

Run `npm run assets` to regenerate. The wardrobe reuses the valley, filigree and coin. See `scripts/art/slayer.mjs` for articulation, `scripts/art/specials.mjs` for portrait cuts, and `src/game/impact.ts` for the blade trail.

## Phase 2

Version 1.5.1 uses four original transparent sheets with six upper-body poses per hero. The built-in image generator used the existing Typebound cast sheet as a character reference. See [art briefs](PROMPTS.md). No external artwork or audio is required.

| Source | Packed asset | Purpose |
| --- | --- | --- |
| `art/{knight,archer,mage,dwarf}-special.png`, `scripts/art/specials.mjs` | `src/assets/*-special.png`, `src/assets/special.json` | 448 × 208 cells with eye lines and light positions |
| `src/game/special.ts` | Phaser graphics and local fonts | Animated portrait, glints, character effects, seal and skill title |

Version 1.5.0 reuses the existing four heroes’ ultimate frames. The close-up, moving lines and seal are drawn locally by Phaser in `src/game/special.ts` using the existing artwork and fonts. No new third-party assets are required.

The built-in image generator created three new knight sheets from the player’s supplied blue-plume reference. The main sheet also guided the two additional sheets. The title uses a 94 × 51 patch from a matching color edit of the original title painting. The other three heroes retain their established artwork. The earlier gold-plume source remains in `art/knight.png` for historical reference. The player supplied a three-creature reference for 1.4.0. The built-in image generator produced four matching enemy sheets and a fifth sheet of transition poses. Ornaments and inventory icons use original programmatic pixel artwork. The two new environment sources were created with the built-in image generator. No downloaded game artwork is used. All assets are local. Project-specific artwork carries no independent public license.

| Source | Runtime asset in `src/assets/` | Use |
| --- | --- | --- |
| `art/knight-{blue,motion,stride}.png`, `scripts/art/{heroes,knight}.mjs` | `knight.png`, `knight-portrait.png`, `selection.png` | 12 combat and resting poses plus eight walking poses |
| `art/{archer,mage,dwarf}.png`, `scripts/art/{pixels,heroes,boots,equipment,poses}.mjs` | `archer.png`, `mage.png`, `dwarf.png`, `selection.png` | Hero animations and picker |
| `art/{slime,goblin,elite,troll,monster-motion}.png`, `scripts/art/monsters.mjs` | `slime.png`, `goblin.png`, `elite.png`, `troll.png` | Enemy animations |
| `scripts/assets.mjs` and `src/assets/clips.json` | `*-portrait.png` and packed sheets | First-frame portraits, alignment and clipping checks |
| `scripts/art/interface.mjs` and `src/assets/icons.json` | `relics.png`, `filigree.png`, `endcap.png`, `walnut.png` | 16 icons, corner ornament, health-frame ends and wood |
| `art/valley.png` and `art/grove.png` | `valley.webp`, `grove.webp` | Far vista and transparent near woodland. See [prompts](PROMPTS.md) |
| `scripts/art/scenery.mjs`, `art/forest.png`, `art/title.png`, `art/title-blue.png` | `ridge.png`, `verge.png`, `path.webp`, `title.webp` | Seeded firs and foliage, cut-out causeway, title |
| `src/game/impact.ts`, `heroEffects.ts`, `landscape.ts`, `ForestScene.ts` | Phaser graphics | Trails, magic, particles, water, lights, shadows and flashes |

Run `npm run assets` from the project root to reproduce the assets. The build uses Node and Sharp with a deterministic seed. Regular web and offline builds use the packed assets directly. The packer reads the six active hero sheets and five enemy sheets in `art/` on every regeneration. The reference image itself is not embedded in the game.

## Archived 1.1 sources

The following table records how the earlier version was produced. The Phase 2 table above describes the current runtime assets.

The built-in image generator created seven source PNGs for TYPEBOUND. The three new hero sheets adapt the user's supplied character reference using the existing knight sheet as a style guide. [The prompt set](PROMPTS.md) is preserved here. All runtime assets are local. No independent public license is granted for project-specific artwork.

| Source | Runtime asset | Purpose |
| --- | --- | --- |
| `art/title.png` | `src/assets/title.webp` | Knight on an overlook, castle, valley, mountains and waterfall |
| `art/forest.png` | `src/assets/forest.webp` | Panoramic side-view forest, ruins, canopy and stone platform |
| `art/knight.png` | `src/assets/knight.png`, `knight-portrait.png` | Six transparent action poses plus four derived idle and step cels |
| `art/archer.png` | `src/assets/archer.png`, `archer-portrait.png` | Green hood, golden braid, recurve bow and quiver |
| `art/mage.png` | `src/assets/mage.png`, `mage-portrait.png` | Violet robes, star hat and crystal staff |
| `art/dwarf.png` | `src/assets/dwarf.png`, `dwarf-portrait.png` | Armored dwarf with braided copper beard and rune hammer |
| `src/game/heroEffects.ts` | Runtime Phaser graphics | Arcing arrows, stars, crystal bolts, hammer trails and shockwaves |
| `art/monsters.png` | `src/assets/slime.png`, `goblin.png`, `troll.png` and corresponding `-portrait.png` files | Three transparent poses for each enemy |
| `src/components/Art.tsx` | Inline SVG | Original winged sword crest, icon set, gold coin and interface motifs |
| `src/game/ForestScene.ts` | Runtime Phaser graphics | Blades, sparks, glow, leaves, dust, grass, shadows, shafts, aura and floating damage |

## Third-party materials

- Cinzel 800, JetBrains Mono 500 and Noto Serif TC 700 are locally bundled through Fontsource. Each uses the SIL Open Font License 1.1.
- React, React DOM, Phaser 3, Zustand, Zod and the included runtime libraries use MIT licenses. See the exact installed notices in [public/NOTICES.txt](../public/NOTICES.txt). The file is copied into the static site and embedded as a comment in the offline HTML. Run `npm run notices` after changing runtime dependencies.
- The English practice sets and Python exercises are included directly in source. A few examples follow the patterns provided in the project brief. The practice text and custom input never leave the client.
- The soundtrack plays locally through a single HTML audio element. Phaser audio stays disabled. No remote services are required.
