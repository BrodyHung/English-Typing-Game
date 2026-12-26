import { afterEach, it, expect, vi } from 'vitest'
import { finish, initialSave, loadSave, parseSave, writeSave } from '../src/services/save'
import { stages } from '../src/data/stages'
import { blankMetrics } from '../src/typing/engine'
import { start, choose, typeKey, pause, resume, tick, useGame, leave, mode } from '../src/stores/game'

const stats = { ...blankMetrics(), correct: 100, fresh: 100, incorrect: 5, best: 43, errors: { b: 5 } }
afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
  leave()
  useGame.setState({ save: initialSave() })
})
it('round trips a versioned save', () => {
  let data = ''
  vi.stubGlobal('localStorage', {
    getItem: () => data,
    setItem: (_: string, value: string) => {
      data = value
    },
  })
  const save = finish(initialSave(), 1, 'English', 'win', true, 32000, stats)
  expect(writeSave(save)).toBe('')
  expect(loadSave().save).toEqual(save)
  expect(save.scores[0]).toBeGreaterThan(0)
  expect(save.unlocked).toBe(2)
})
it('defaults older saves to music on, remembers mute and rejects invalid preferences', () => {
  const save = { ...initialSave(), gold: 35 }
  const parse = (music?: unknown) =>
    parseSave(JSON.stringify({ ...save, options: { ...save.options, music } }))
  expect(parse()).toEqual(save)
  expect(parse(false).options.music).toBe(false)
  expect(() => parse('false')).toThrow()
})
it('rejects damaged, inconsistent and unknown saves', () => {
  for (const change of [
    { version: 2 },
    { gold: -1 },
    { unlocked: 10 },
    { xp: 9999 },
    { options: null },
  ]) {
    expect(() => parseSave(JSON.stringify({ ...initialSave(), ...change }))).toThrow()
  }
  vi.stubGlobal('localStorage', { getItem: () => '{broken' })
  expect(loadSave().save).toEqual(initialSave())
  expect(loadSave().warning).toBeTruthy()
})
it('keeps languages separate and awards no XP after a loss', () => {
  const save = finish(initialSave(), 1, 'Python', 'loss', false, 10000, stats)
  expect(save.lifetime.Python.errors.b).toBe(5)
  expect(save.lifetime.English.correct).toBe(0)
  expect(save.xp).toBe(0)
  expect(save.unlocked).toBe(1)
})
it('carries level excess, keeps best scores and caps unlocks at 10', () => {
  let s = initialSave()
  for (const stage of stages) s = finish(s, stage.id, 'English', 'win', false, 50000, stats)
  const replay = finish(s, 1, 'English', 'win', false, 50000, blankMetrics())
  expect(replay.scores[0]).toBe(s.scores[0])
  expect(replay.unlocked).toBe(10)
  expect(replay.level).toBeGreaterThan(1)
  expect(parseSave(JSON.stringify(replay))).toEqual(replay)
  const level = finish({ ...initialSave(), xp: 90 }, 1, 'English', 'win', false, 50000, stats)
  expect([level.level, level.xp, level.gold]).toEqual([2, 30, 15])
})
it('gates locked stages, waits for input and advances after victory', () => {
  vi.useFakeTimers()
  start(2)
  expect(useGame.getState().run).toBeNull()
  choose({ category: 'custom', custom: 'cat ' })
  mode(true)
  start(1)
  typeKey('Backspace', 1)
  expect(useGame.getState().run?.clock.since).toBeNull()
  for (let i = 0; i < 100; i++) typeKey('cat '[i % 4], 100 + i * 50)
  expect(useGame.getState().page).toBe('ending')
  vi.advanceTimersByTime(2000)
  expect(useGame.getState().page).toBe('victory')
  expect(useGame.getState().save.defeated).toBe(1)
  start(2)
  expect(useGame.getState().run?.stage.id).toBe(2)
})
it('suspends damage and input, resumes and handles player death', () => {
  vi.useFakeTimers()
  choose({ category: 'custom', custom: 'ab' })
  mode(false)
  start(1)
  typeKey('a', 100)
  pause(false, 300)
  tick(50000)
  typeKey('b', 60000)
  expect(useGame.getState().run?.entry.pos).toBe(1)
  resume(61000)
  tick(61100)
  expect(useGame.getState().run?.fight.player).toBe(100)
  for (let i = 1; i <= 12; i++) tick(61000 + i * 12000)
  vi.advanceTimersByTime(1800)
  const state = useGame.getState()
  expect(state.page).toBe('defeat')
  expect(state.run?.fight.player).toBe(0)
  expect(state.save.defeated).toBe(0)
})
