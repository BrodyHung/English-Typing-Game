# TYPEBOUND — Chronicles of the Keyboard

**鍵刃傳說** is a keyboard-driven fantasy RPG with a Traditional Chinese interface. The first chapter, 翡翠森林 (Emerald Forest), has ten encounters. Play in a desktop browser with a physical keyboard. Art, fonts and music ship locally. There is no backend, login or analytics.

## 背景音樂

封面與選角時播放《林間慢步》，進入冒險或自由練習關卡時切換為《山丘上的第一顆星》。兩首皆循環播放，切到其他分頁會暫停。若瀏覽器限制自動播放，點一下封面或按方向鍵就能開始。封面與戰鬥畫面右上角都有音樂開關，也能在「遊戲設定」調整「背景音樂」。遊戲會記住開關狀態。

## 英雄造型 · 1.6.1

在「開始冒險」或「自由練習」的選角頁按「英雄造型」，切換到「弓箭手」即可試演「妖精弓手」。弓箭手的「妖精弓手」和騎士的「哥布林殺手」各需 60 金幣。可免費試演，按「解鎖並換上」才會扣款，之後隨時能免費換回原裝。兩位英雄分別記住造型，連擊門檻、傷害和獎勵都保持原樣。舊存檔會保留已購買的騎士造型。

[妖精弓手造型](docs/shots/sylvan-wardrobe-1366.png) · [森光流矢實戰](docs/shots/sylvan.webp) · [赤瞳突刺實戰](docs/shots/slayer.webp)

Use `npm run test:wardrobe` after `npm run offline` to verify the shop. Set `RECORD_SKIN=1` to capture an animated preview in the test output folder.

## Phase 2 · Version 1.5.1

[Watch all four special attacks](docs/shots/specials.webp). In the offline art inspector choose **必殺技特寫** to replay a hero's move, scrub the six poses, or switch to the empowered version. The full attack lasts about 1.5 seconds. Reduced effects skip the close-up.

Adventure enemies counter each new typing mistake. Press Backspace to correct it. Relaxed practice keeps you safe. In either mode, every 20 consecutive correct inputs trigger the selected hero's special attack for 16 extra damage. Every 100th gives 32 extra damage. Keep typing during the animation.

Open **offline/TYPEBOUND.html** for the game or **offline/Art-Preview.html** for the sprite inspector. On the local Vite server, open `/preview.html` for the same inspector. The two offline files work independently. [View the cast and palettes](docs/shots/cast.png), [inspect the monsters](docs/shots/bestiary.png) or [compare 1.3.2 and 1.4.0](docs/compare.html) with the draggable divider. See [before and after screenshots](docs/VISUAL_CHANGES.md) and [animation notes](docs/ART_DIRECTION.md).

## Play

Both practice modes include a hero picker. Click a portrait or use 1–4 on the preparation screen. The game remembers your choice. Progress is shared, and each completed session keeps its own hero in the log. Saves predating hero selection default to the knight.

| Key | Hero | Attack |
| --- | --- | --- |
| 1 | 銀甲騎士 · Knight | Sword lunge |
| 2 | 精靈弓手 · Elf Archer | Emerald arrows |
| 3 | 星辰法師 · Star Mage | Star bolts |
| 4 | 矮人戰士 · Dwarf | Hammer shockwave |

Open the included standalone **TYPEBOUND.html** in Chrome or Edge, or use the Vite project below. The offline edition works without a server. Keep the file in one location to retain its browser storage. Export a JSON save from 遊戲設定 before switching browser, file location or site.

1. Choose 開始冒險 for timed combat or 自由練習 for relaxed practice with full rewards.
2. Select 常用單字, 英文句子, 短篇段落, 工程詞彙, Python or 自訂文字. For Python, pick a topic or mix them. Select a difficulty in adventure mode.
3. Use 選擇關卡 to replay any unlocked encounter, or the gold button to play your highest unlocked stage.
4. Switch to English input. Match the highlighted character exactly. The timer starts on your first scored attempt. A red cursor means press Backspace before trying again.
5. Choose 下一關 after a win to keep your position in an unfinished passage. Combat and session statistics restart at each stage. The next exercise loads automatically if the current one ends mid-battle.

| Control | Action |
| --- | --- |
| Up / Down, Enter | Select from the main menu |
| Space | Type a space |
| Enter | Type a line break. On the results screen, advance or retry when no button is focused |
| Tab | Enter four expected spaces in one keystroke |
| Backspace | Clear a mistake, or move back one character |
| Esc | Pause, resume or go back |
| Focus leaves the game | Pause the current battle |

Paste only into the custom exercise field. It accepts English, printable ASCII punctuation, tabs and line breaks, up to 5,000 characters. Enable Python mode there for line-based attacks. Code is always practice text. Game settings include automatic indentation, visible whitespace, reduced effects, screen shake and hit flash.

## Development

Use Node.js 22.13+ or Node.js 24 with npm. Development was tested with Node.js 24 on Windows.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Use `npm ci` for a clean install from the committed lockfile.

| Command | Purpose |
| --- | --- |
| `npm run typecheck` | Check strict TypeScript, including tests |
| `npm run lint` | ESLint for source, tests and scripts |
| `npm run format:check` | Check Prettier formatting |
| `npm run test` | Vitest logic, progression and pacing tests |
| `npm run build` | Typecheck and build the relative-path site into `dist/` |
| `npm run preview` | Preview `dist/` locally |
| `npm run offline` | Build both standalone HTML files in `offline/` |
| `npm run test:art` | Check all clips and controls in the offline viewer |
| `npm run test:visuals` | Capture matching idle, contact and ultimate views and test reduced motion |
| `npm run test:browser` | Exercise the site build in headless Chrome at three viewport sizes |
| `npm run test:chapter` | Exercise the offline build in headless Chrome, including the full chapter |
| `npm run test:heroes` | Play all four heroes in the offline build and check selection, progress and history |
| `python scripts/validate.py` | Parse shipped Python and verify expected outputs. Install NumPy to include array and image lessons |
| `npm run assets` | Draw the sheets and interface art, then pack scenery from `art/` |
| `npm run notices` | Refresh third-party license notices after dependency updates |

Build the matching edition before each Playwright suite. Both use installed Google Chrome by default. Set `CHANNEL=msedge` for Edge or install Chromium with `npx playwright install chromium` and set `CHANNEL=chromium`. The layout suite maps a test origin and project subdirectory to the local production files in memory. No site is published. To test a local server instead, set `GAME_URL` to its full URL. Screenshots go to `test-results/` unless `SHOTS` is set.

The normal build uses relative asset paths for GitHub Pages. Use the **contents** of `dist/` as the static site root when publication is authorized. No deployment workflow is enabled.

## Project guide

- [Game design, formulas and controls](docs/GAME_DESIGN.md)
- [Architecture and extension guide](docs/ARCHITECTURE.md)
- [Art direction](docs/ART_DIRECTION.md)
- [Asset inventory and licenses](docs/ASSETS.md) and [generation prompts](docs/PROMPTS.md)
- [Release checks](docs/QA.md)
- [Future work](docs/ROADMAP.md)
- [Contributor conventions](AGENTS.md)
