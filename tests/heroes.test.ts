import { afterEach, expect, it, vi } from 'vitest'
import { heroIds } from '../src/data/heroes'
import { finish, initialSave, parseSave, loadSave, storageKey } from '../src/services/save'
import {
  selectHero,
  useGame,
  mode,
  start,
  typeKey,
  leave,
  pause,
  cues,
  revealImpact,
} from '../src/stores/game'
import { blankMetrics } from '../src/typing/engine'

afterEach(() => {
  vi.useRealTimers()
  leave()
  useGame.setState({ save: initialSave() })
  vi.unstubAllGlobals()
})
it('preserves lethal special damage and the session clock without any render frames', () => {
  vi.useFakeTimers()
  useGame.setState({
    practice: { category: 'custom', custom: 'aaaaa', asCode: false, topic: '' },
  })
  mode(true)
  start(1)
  for (let i = 0; i < 20; i++) typeKey('a', i * 100)
  const first = useGame.getState().run!
  expect(first.fight.enemy).toBe(64)
  expect(first.cast?.before).toBe(90)
  for (let i = 20; i < 40; i++) typeKey('a', i * 100)
  const ending = useGame.getState().run!
  expect(ending.fight.enemy).toBe(0)
  expect(ending.clock).toEqual({ elapsed: 3900, since: null })
  expect(cues.map((c) => c.action)).toEqual(['ultimate', 'victory'])
  revealImpact(first.cast!.cue)
  expect(useGame.getState().run?.cast).toBe(ending.cast)
  revealImpact(ending.cast!.cue)
  expect(useGame.getState().run?.cast).toBeUndefined()
  expect(useGame.getState().save.defeated).toBe(1)
})
it('concludes a lethal counter immediately and records the last miss once', () => {
  vi.useFakeTimers()
  useGame.setState({
    practice: { category: 'custom', custom: 'abc', asCode: false, topic: '' },
  })
  mode(false)
  start(1)
  for (let i = 0; i < 51; i++) {
    typeKey('!', i * 100)
    typeKey('Backspace', i * 100 + 50)
  }
  const { page, run, save } = useGame.getState()
  expect(page).toBe('ending')
  expect(run?.fight.player).toBe(0)
  expect(run?.entry.stats.incorrect).toBe(50)
  expect(cues.map((c) => c.action)).toEqual(['enemy', 'death'])
  expect(save.history).toHaveLength(1)
  expect(save.history[0].result).toBe('loss')
  vi.advanceTimersByTime(2000)
  expect(useGame.getState().page).toBe('defeat')
})
it('reads existing v1 JSON and attributes original wins to the knight', () => {
  const save = finish(initialSave(), 1, 'English', 'win', false, 30000, {
    ...blankMetrics(),
    fresh: 50,
    correct: 50,
  })
  const legacy = JSON.stringify(save, (key, value) => (key === 'hero' ? undefined : value))
  expect(parseSave(legacy)).toEqual(save)
  const data = new Map([[storageKey, legacy]])
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => data.get(key),
    setItem: (key: string, value: string) => data.set(key, value),
  })
  useGame.setState(loadSave())
  selectHero('mage')
  expect(loadSave().save).toEqual({ ...save, hero: 'mage' })
})
it('rejects nonexistent heroes in preferences and past runs', () => {
  const save = finish(initialSave(), 1, 'English', 'win', false, 30000, blankMetrics())
  expect(() => parseSave(JSON.stringify({ ...save, hero: 'fake' }))).toThrow()
  expect(() =>
    parseSave(JSON.stringify({ ...save, history: [{ ...save.history[0], hero: 'fake' }] })),
  ).toThrow()
})
it.each(heroIds)('uses %s for the whole encounter and preserves shared progress', (hero) => {
  useGame.setState({
    save: finish(initialSave(), 1, 'English', 'win', false, 18500, blankMetrics()),
    practice: { category: 'custom', custom: 'day light', asCode: false, topic: '' },
  })
  selectHero(hero)
  mode(true)
  start(2)
  for (const [i, k] of Array.from('day').entries()) typeKey(k, 300 + i * 250)
  selectHero(hero === 'knight' ? 'mage' : 'knight')
  const run = useGame.getState().run!
  expect(run.hero).toBe(hero)
  expect(run.stage.hp - run.fight.enemy).toBe(6)
  pause(false, 2000)
  leave()
  const save = useGame.getState().save
  expect(save.unlocked).toBe(2)
  expect(save.gold).toBe(15)
  expect(save.history.map((h) => h.hero)).toEqual([hero, 'knight'])
  expect(parseSave(JSON.stringify(save)).hero).toBe(hero)
})
