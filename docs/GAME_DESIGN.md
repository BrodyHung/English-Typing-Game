# Emerald Forest

Players select Knight, Elf Archer, Star Mage or Dwarf before entering a stage. All four start with 100 HP. The forest road leads past slimes and goblin warriors to an elite goblin at the bridge and an ancient troll in the last clearing. Every encounter starts at full HP. Each stage has a title, enemy, health pool, attack period, attack damage and rewards in `src/data/stages/index.ts`.

The knight lunges, the archer releases arrows, the mage launches star bolts and the dwarf slams a hammer. A volley still resolves a single damage event. Only the visual choreography varies. This keeps scores comparable and lets players choose freely without losing progress.

## The typing contract

An accepted manual input is a printable character, Enter for a line break or Tab matching four consecutive spaces. Tab counts as one manual attempt. With auto-indent enabled, an accepted Enter also skips the leading spaces on the new Python line. Those spaces grant no attempts, combo or damage. Text progress includes skipped positions. Code uses LF line breaks. Displayed whitespace marks never modify the target.

A wrong attempt freezes the cursor and resets the combo. Backspace clears that mark first. Outside correction, Backspace retreats one position. Further typing is ignored while a correction is pending. Error counts are keyed by the expected character, including spaces and newlines. Paste, modifier shortcuts, composition events, key repeats and Backspace do not score. An exercise retains the furthest position reached. Re-entering a character behind that position counts as a manual attempt but cannot award score, combo or a second hit.

The first scored attempt starts the clock. Losing focus, hiding the tab, opening battle settings or pausing freezes the active clock. A session ends when HP reaches zero or the player leaves through pause. Result animation time and pauses are excluded. Quitting through pause records a started practice without combat rewards.

| Display | Calculation |
| --- | --- |
| WPM | Correct manual attempts / 5 / active minutes |
| CPM | Correct manual attempts / active minutes |
| Raw WPM | All scored attempts / 5 / active minutes |
| Accuracy | 100 × correct attempts / all scored attempts |
| Best combo | Longest uninterrupted chain of newly credited manual inputs |
| Stage score | max(0, 10 × newly credited inputs + 3 × best combo − 5 × mistakes) |

Speeds are rounded to whole numbers, accuracy to one decimal. Before a scored attempt accuracy reads 100%. Live WPM and CPM wait one second to avoid unstable opening values. Lifetime rates divide summed counts by summed active time for each language. History holds the most recent 100 sessions. Earlier totals remain in the lifetime data.

## Combat

Every newly reached manual input banks two base damage at the multiplier in effect on that input. A completed English word, completed Python line, exercise end, six banked inputs or multiplier milestone releases the bank once. Spaces and Enter contribute too. Damage is accumulated in tenths and rounded at release. A miss resets the multiplier for future inputs and leaves earlier contributions intact. A long burst produces a heavy slash. A line ending triggers a skill. Critical numbers identify heavy and skill impacts. There is no random damage roll.

| Combo | Multiplier | Presentation |
| --- | --- | --- |
| 0–19 | 1.0 | Standard strike |
| 20–49 | 1.2 | Blade glint |
| 50–99 | 1.5 | Double slash |
| 100+ | 2.0 | Enhanced trails and blue sparks |

Every 20 consecutive newly credited inputs release the bank with 16 bonus damage. Every 100th uses a 32-point bonus instead. Charge carries between exercises in one encounter. A mistake resets it. Repeated input behind the frontier gives no additional charge. All heroes have the same damage. Each plays a brief close-up followed by their own weapon animation. Reduced effects skip the close-up. The enemy HP display reveals the hit at contact while combat, grading and the clock resolve independently of rendering.

In adventure mode, each scored miss triggers one counter. Easy costs 1 HP. Normal and hard cost 20% of the adjusted enemy power rounded to the nearest point, with a minimum of 1 HP. The foe gets at least 1.2 seconds to recover before the next timed warning. Keys ignored while awaiting Backspace cost nothing.

Enemies telegraph attacks during the last 1.05 seconds. Normal uses the listed period and power. Easy multiplies period by 1.65 and damage by 0.55. Hard uses 0.78 and 1.25. Relaxed mode removes incoming attacks altogether. These settings do not change rewards. The boss has 620 HP and hits for 16 every 24 seconds on normal. The initial target is 15–30 WPM. Easy is suitable for slower players or difficult code.

Victory grants the stage's fixed XP and gold, updates the best score and unlocks the next encounter. Level L requires 100 + 35 × (L − 1) XP. Excess carries forward. Replays earn rewards. Each alternative appearance costs 60 gold once. The knight can wear Goblin Slayer and the archer can wear High Elf Archer. The wardrobe remembers each choice separately. Trying its attack and switching owned appearances are free. Each hero's attack timing, strength and rewards stay the same. All four heroes share the same level, gold and unlocks.
