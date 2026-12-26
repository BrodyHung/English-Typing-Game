import { describe, it, expect } from 'vitest'
import { startText, accept, elapsed, freeze, rates } from '../src/typing/engine'
import { readKey } from '../src/typing/input'
import { attack, enemyTurn, newFight, multiplier, type Cue } from '../src/game/combat'
import { stages, encounter } from '../src/data/stages'
import { snippets, topics } from '../src/data/python'
import { common, engineering, paragraphs, sentences } from '../src/data/english'
import { nextExercise, initialPractice } from '../src/data/exercises'

function simulate(text: string, keys: string[], python = false, auto = false) {
  let entry = startText(text),
    fight = newFight(stages[9])
  const events: Cue[] = []
  for (const k of keys) {
    const a = attack(fight, entry, k, python, auto, null, 0)
    entry = a.entry
    fight = a.fight
    if (a.cue) events.push(a.cue)
  }
  return { entry, fight, events }
}
describe('input', () => {
  it('preserves case and spaces', () => {
    const { entry } = simulate('A a', ['A', ' ', 'a'])
    expect(entry.pos).toBe(3)
    expect(entry.stats.correct).toBe(3)
  })
  it('requires correction and retains the expected key in history', () => {
    const { entry, fight } = simulate('Ab', ['a', 'A', 'Backspace', 'A', 'z', 'Backspace', 'b'])
    expect(entry.pos).toBe(2)
    expect(entry.stats).toEqual({
      correct: 2,
      fresh: 2,
      incorrect: 2,
      errors: { A: 1, b: 1 },
      combo: 1,
      best: 1,
    })
    expect(fight.player).toBe(100)
  })
  it('ignores modifier, composition, repeat and paste shortcut events', () => {
    const base = { key: 'a', preventDefault() {} }
    for (const e of [
      { key: 'Shift' },
      { ctrlKey: true, key: 'v' },
      { metaKey: true },
      { repeat: true },
      { isComposing: true },
      { keyCode: 229 },
    ]) {
      expect(readKey({ ...base, ...e })).toBeUndefined()
    }
  })
  it('does not score inserted indentation', () => {
    const { entry, events } = simulate('x\n        y', ['x', 'Enter', 'y'], true, true)
    expect(entry.pos).toBe(11)
    expect(entry.stats.correct).toBe(3)
    expect(events.map((c) => c.damage)).toEqual([2, 4])
    expect(events.map((c) => c.action)).toEqual(['skill', 'skill'])
  })
  it('consumes four spaces with a single manual Tab', () => {
    const { entry } = simulate('    x', ['Tab', 'x'], true)
    expect(entry.stats.correct).toBe(2)
    expect(entry.pos).toBe(5)
    expect(simulate('  x', ['Tab'], true).entry.wrong).toBe('Tab')
  })
  it('ignores backspace at zero', () => {
    const entry = startText('a')
    expect(accept(entry, 'Backspace', false, false).scored).toBe(false)
  })
  it('computes manual WPM, CPM, raw WPM and accuracy', () => {
    expect(rates(100, 25, 120000)).toEqual({ wpm: 10, cpm: 50, raw: 13, accuracy: 80 })
    expect(rates(0, 0, 0)).toEqual({ wpm: 0, cpm: 0, raw: 0, accuracy: 100 })
  })
  it('freezes the clock and excludes paused time on resume', () => {
    const c = freeze({ elapsed: 20, since: 100 }, 160)
    expect(elapsed(c, 880)).toBe(80)
    expect(elapsed({ ...c, since: 1000 }, 1150)).toBe(230)
  })
})
describe('combat', () => {
  it('counters each scored miss once and gives the next timed strike a fresh warning', () => {
    const stage = encounter(1, 'normal')
    const ms = stage.period - 50
    const prepared = enemyTurn(newFight(stage), stage, ms, false).fight
    const a = attack(prepared, startText('hello'), 'x', false, false, stage, ms)
    expect(a.cue).toEqual({ action: 'enemy', counter: true, damage: 2 })
    expect(a.fight.player).toBe(98)
    expect(a.fight.preparing).toBe(false)
    expect(enemyTurn(a.fight, stage, stage.period, false).cue).toBeUndefined()
    expect(enemyTurn(a.fight, stage, a.fight.nextHit - 20, false).cue?.action).toBe('prepare')
    const blocked = attack(a.fight, a.entry, 'x', false, false, stage, ms)
    const fix = attack(blocked.fight, blocked.entry, 'Backspace', false, false, stage, ms)
    expect(blocked.cue).toBeUndefined()
    expect(fix.fight).toBe(a.fight)
    expect(fix.entry.stats.incorrect).toBe(1)
    expect(attack(fix.fight, fix.entry, 'x', false, false, stage, ms).fight.player).toBe(96)
  })
  it('resets charge on errors and prevents farming a special by retyping', () => {
    const a = Array(19).fill('a')
    const keys = [...a, 'x', 'Backspace', ...a, 'a', 'Backspace', 'a']
    const { events, entry, fight } = simulate('a'.repeat(40), keys)
    expect(entry.stats.combo).toBe(20)
    expect(events.filter((c) => c.action === 'ultimate')).toHaveLength(1)
    expect(fight.player).toBe(100)
  })
  it('counts a Python line ending only once at the special threshold', () => {
    const line = 'a'.repeat(19)
    const { events, entry } = simulate(line + '\n    b', [...line, 'Enter'], true, true)
    expect(entry.pos).toBe(24)
    expect(entry.stats.combo).toBe(20)
    expect(events.at(-1)).toMatchObject({ action: 'ultimate', milestone: 20, damage: 18 })
  })
  it('releases banked damage once on a word and every sixth character', () => {
    const text = 'we explore'
    const { events } = simulate(text, [...text])
    expect(events.map((e) => e.damage)).toEqual([4, 12, 4])
  })
  it('retyping at the frontier gives neither damage nor combo credit', () => {
    const { entry, events } = simulate('dog cat', [...'dog', 'Backspace', 'g', ...' cat'])
    expect(entry.stats.combo).toBe(7)
    expect(entry.stats.fresh).toBe(7)
    expect(events.map((e) => e.damage)).toEqual([6, 8])
  })
  it('applies multipliers at the threshold, including mid-bank', () => {
    expect([0, 19, 20, 49, 50, 99, 100, 101].map(multiplier)).toEqual([1, 1, 1.2, 1.2, 1.5, 1.5, 2, 2])
    const text = 'a'.repeat(200)
    const { events } = simulate(text, [...text])
    const casts = events.filter((c) => c.action === 'ultimate')
    expect(casts.map((c) => c.milestone)).toEqual([20, 40, 60, 80, 100, 120, 140, 160, 180, 200])
    expect(casts[0].damage).toBe(20)
    expect(casts[4].damage).toBe(39)
  })
  it('stops at zero enemy HP', () => {
    const text = 'a'.repeat(66)
    let f = newFight(stages[0]),
      e = startText(text)
    for (const key of text) {
      const step = attack(f, e, key, false, false, stages[0], 0)
      f = step.fight
      e = step.entry
      if (!f.enemy) break
    }
    expect(f.enemy).toBe(0)
    expect(enemyTurn(f, stages[0], 999999, false).cue).toBeUndefined()
  })
  it('telegraphs, hits once per period and can defeat the player', () => {
    const stage = stages[0],
      f = newFight(stage)
    const prepared = enemyTurn(f, stage, stage.period - 100, false)
    expect(prepared.cue?.action).toBe('prepare')
    const next = enemyTurn(prepared.fight, stage, stage.period, false)
    expect(next.fight.player).toBe(91)
    expect(enemyTurn(next.fight, stage, stage.period + 10, false).cue).toBeUndefined()
    expect(enemyTurn({ ...f, player: 2 }, stage, stage.period, false).fight.player).toBe(0)
  })
  it('offers an untimed mode and adjusts attack pressure by difficulty', () => {
    const stage = stages[9],
      f = newFight(stage)
    expect(enemyTurn(f, stage, 999999, true).fight).toBe(f)
    expect(encounter(10, 'easy').power).toBeLessThan(encounter(10, 'hard').power)
    expect(encounter(1, 'easy').period).toBeGreaterThan(encounter(1, 'hard').period)
  })
})
describe('practice library', () => {
  it('meets unique content targets', () => {
    for (const [pool, n] of [
      [common, 300],
      [engineering, 100],
      [paragraphs, 20],
      [sentences, 100],
      [snippets.map((s) => s.code), 60],
    ] as const)
      expect(new Set(pool).size).toBeGreaterThanOrEqual(n)
    expect(new Set(snippets.map((s) => s.id)).size).toBe(snippets.length)
    expect(new Set(snippets.map((s) => s.category)).size).toBe(topics.length)
  })
  it('avoids immediate repetition through a deck reshuffle', () => {
    const p = { ...initialPractice, category: 'python' as const, topic: topics[0] }
    let prior = ''
    for (let i = 0; i < 24; i++) {
      const { text } = nextExercise(p)
      expect(text).not.toBe(prior)
      prior = text
    }
  })
  it('treats custom code as plain text and normalizes CRLF and tabs', () => {
    expect(nextExercise({ ...initialPractice, category: 'custom', custom: 'A\r\n\tB' }).text).toBe(
      'A\n    B',
    )
  })
})
