import { afterEach, it, expect, vi } from 'vitest'
import { initialSave, appearance, parseSave, finish, equipSkin } from '../src/services/save'
import { skinPrice } from '../src/data/heroes'
import { blankMetrics } from '../src/typing/engine'
import { wear, useGame, start, leave } from '../src/stores/game'

afterEach(() => {
  leave()
  useGame.setState({ save: initialSave() })
  vi.unstubAllGlobals()
})
it('migrates pre-wardrobe progress and old history without changing rewards', () => {
  let save = initialSave()
  for (const stage of [1, 2, 3])
    save = finish(save, stage, 'English', 'win', stage === 1, 2000, blankMetrics())
  expect(save.gold).toBe(skinPrice)
  const raw = JSON.stringify(save, (k, v) => (k === 'wardrobe' || k === 'art' ? undefined : v))
  expect(parseSave(raw)).toEqual(save)
})
it('requires enough coins, charges only once, and snapshots each appearance', () => {
  const poor = { ...initialSave(), gold: skinPrice - 1 }
  expect(equipSkin(poor, 'slayer')).toBe(poor)
  const first = equipSkin({ ...poor, gold: skinPrice + 7, hero: 'mage' }, 'slayer')
  expect(first.gold).toBe(7)
  expect(appearance(first)).toBe('slayer')
  expect(appearance(first, 'mage')).toBe('mage')
  expect(equipSkin(first, 'slayer')).toBe(first)
  const worn = finish(first, 1, 'Python', 'exit', false, 2000, blankMetrics())
  const original = equipSkin(worn, 'knight')
  expect(appearance(original)).toBe('knight')
  const restored = parseSave(JSON.stringify(original))
  expect(restored.history[0]).toMatchObject({ hero: 'knight', art: 'slayer' })
  expect(equipSkin(restored, 'slayer')).toEqual(worn)
})
it('rejects unrecognized wardrobe versions, invalid ownership and mismatched history', () => {
  const save = initialSave()
  for (const wardrobe of [
    { version: 2, slayer: 'owned' },
    { version: 1, slayer: true },
  ])
    expect(() => parseSave(JSON.stringify({ ...save, wardrobe }))).toThrow()
  const entered = finish({ ...save, hero: 'archer' }, 1, 'English', 'exit', true, 0, blankMetrics())
  entered.history[0].art = 'slayer'
  expect(() => parseSave(JSON.stringify(entered))).toThrow()
})
it('upgrades a knight-only wardrobe and preserves both outfits separately', () => {
  const knight = finish(
    equipSkin({ ...initialSave(), gold: skinPrice * 2 }, 'slayer'),
    1,
    'English',
    'exit',
    false,
    1000,
    blankMetrics(),
  )
  const migrated = parseSave(
    JSON.stringify({
      ...knight,
      wardrobe: { version: 1, slayer: 'equipped' },
      history: [{ ...knight.history[0], art: undefined, slayer: true }],
    }),
  )
  expect(migrated).toEqual(knight)
  expect(appearance(migrated, 'archer')).toBe('archer')
  const poor = { ...migrated, gold: skinPrice - 1 }
  expect(equipSkin(poor, 'sylvan')).toBe(poor)
  const both = equipSkin(migrated, 'sylvan')
  expect(both.gold).toBe(0)
  expect(appearance(both)).toBe('sylvan')
  expect(appearance(both, 'knight')).toBe('slayer')
  const worn = finish(both, 1, 'Python', 'win', true, 1000, blankMetrics())
  const changed = equipSkin(worn, 'archer')
  expect(changed.wardrobe).toEqual({ version: 1, slayer: 'equipped', sylvan: 'owned' })
  expect(changed.history.map((h) => h.art)).toEqual(['sylvan', 'slayer'])
  expect(equipSkin(parseSave(JSON.stringify(changed)), 'sylvan')).toEqual(worn)
})
it('keeps the balance and outfit intact if storage is full or a run is active', () => {
  const save = { ...initialSave(), gold: skinPrice }
  const setItem = vi.fn(() => {
    throw Error('Quota exceeded')
  })
  vi.stubGlobal('localStorage', { setItem })
  useGame.setState({ save, page: 'practice' })
  expect(wear('slayer')).toContain('未扣款')
  expect(useGame.getState().save).toBe(save)
  start(1)
  wear('slayer')
  expect(setItem).toHaveBeenCalledTimes(1)
  expect(useGame.getState().save).toBe(save)
})
