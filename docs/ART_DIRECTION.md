# Typebound art direction

## Composition

The royal-blue plume and gold-trimmed cape identify the knight in the menu and throughout combat. The original overlook remains in the title with a matching blue plume. The battle now looks out toward a lit castle and two falls. The clearest sky sits between the combatants. The actors stand on a shared ground line 81% down the scene. Treat the upper sides as reserved for health, portraits and the attack timer.

The valley, fir ridge, near woodland, mossy causeway and foreground leaves are independent Phaser images. An entrance pan and a slow drift move them by different amounts. The layer origins include spare width at the edges. Water highlights, lantern light, pollen and windblown leaves give secondary motion. Later encounters use cool haze, dusk or a violet boss tint. Simplified effects hold scenery and resting actors still.

## Drawing and animation

Player cels are 288 × 224 with the foot anchor at (126, 218). Enemy cels are 320 × 224 with the foot anchor at (180, 218). The extra space in front of the heroes accommodates a sword lunge, the bow and a staff at full extension. Keep the anchor fixed when adding equipment. The player faces right. Enemy art faces left. Gold trims share a highlight ramp across armor, shields, weapons, portraits and interface details. The warm rim, dark outlines, cool reflected light and saturated cloth separate actors from the green woodland.

| Clip | Hero frames | Enemy frames |
| --- | ---: | ---: |
| Idle | 8 | 8 |
| Walk | 8 | — |
| Attack | 10 | 10 |
| Heavy | 14 | — |
| Hit | 6 | 6 |
| Death | 12 | 12 |
| Victory | 10 | — |
| Ultimate | 20 | — |
| Block | 4 | — |
| Prepare | — | 6 |

The blue-plume knight uses 20 drawings across three transparent master sheets. [Pose definitions](../scripts/art/knight.mjs) locate the waist, wrist, feather and visor directly on each full-size source. The eight walking poses have their own heel contacts. The resting sword stays on the ground as the knight breathes. Torso, cape and plume overlap at moving seams. Additional drawings bridge the stages of the attack, hit, recovery and kneeling animations. The sword reaches the target on frames 5, 7 and 9 of the strike, heavy and ultimate clips, counting from one.

The archer, mage and dwarf each have six source poses. Their [pose keys and masks](../scripts/art/poses.mjs) are measured on a 900 × 600 design grid. [The shared renderer](../scripts/art/heroes.mjs) separates the layers and keeps the foot anchor fixed. [Walking legs](../scripts/art/boots.mjs) redraw the other three heroes’ greaves and boots. The eight-frame selector uses the same idle drawings as the game. Ranged shots detach before the target recoils. Python line skills reuse the heavy clip with enhanced effects.

Both actors share one display scale in Phaser. Idle art is 96 pixels high for the slime, 120 for the goblin, 140 for the sentinel and 174 for the troll, with a few pixels of breathing room. [The enemy packer](../scripts/art/monsters.mjs) keys out the white backgrounds, isolates neighboring drawings by connected area, aligns the feet and animates weight transfer, cloth, core light and recoil. Indexed PNGs preserve hard pixel edges.

The slime compresses around a fractured amber core and sheds droplets. The goblin and gold-trimmed bridge sentinel lift, cut and recover with separate drawings. The troll advances before lifting its club clear of the health bar. With reduced motion, the troll keeps a lower guard. Stones and a ground ring mark the slam.

## Ultimate close-ups

The first 1,040 ms show six poses on a separate Phaser layer inside the arena. The 380 ms follow-through uses the existing arena sprites, with 48 ms of impact hold. The portraits share an eye anchor. Each pose stores an individual eye height and a point for the light on the blade, arrow, star or hammer. The move-specific camera track follows the weapon on release. Pausing holds the playhead. Reduced effects skip the insert and retain the short attack. The world and HUD keep their original dimensions. Only the visual HP reveal waits for contact.

Use **必殺技特寫** in the art viewer to replay and scrub the same layer. After building the offline edition, `npm run preview:specials` captures all four in-game attacks at 25 fps to `test-results/specials.webp`.

## Interface and inspection

Use walnut behind information, dark navy under practice text, and small jewel and metal details at the edges. Cinzel anchors the title. Noto Serif TC labels the menus. JetBrains Mono keeps exercise spacing fixed. Completed text stays mint, the current character is amber, and a mistake shows red with a correction hint. The typing panel remains outside the camera.

Open `preview.html` through Vite or `offline/Art-Preview.html` directly. Select an actor and action, pause, click any thumbnail or step by one frame. Use 2–30 FPS or turn on the transparency grid. The parchment lineup shows each hero's resting silhouette and costume swatches. Select any figure to inspect the idle loop. The bestiary below the lineup displays the actual idle, preparation and contact frames. Select one to inspect the corresponding clip. The complete sheet follows the bestiary. The download link saves its original PNG. This page does not start a game or use a player save.

Inspect 1920×1080, 1366×768 and 1280×720. Check attack contact, feet, hero selection, cooldown clearance, typing alignment and reduced effects. See the [visual comparison](VISUAL_CHANGES.md).
