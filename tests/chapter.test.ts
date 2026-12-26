import { describe, expect, it } from 'vitest'
import { attack, enemyTurn, newFight } from '../src/game/combat'
import { encounter, stages } from '../src/data/stages'
import { startText } from '../src/typing/engine'
import type { Difficulty } from '../src/data/balance'

function play(stageId: number, difficulty: Difficulty, wpm: number, mistakeEvery: number) {
  const stage = encounter(stageId, difficulty)
  let fight = newFight(stage),
    time = 0
  const text = 'from here we can see the old castle '.repeat(25)
  let entry = startText(text)
  function press(key: string) {
    time += 60000 / (5 * wpm)
    fight = enemyTurn(fight, stage, time, false).fight
    if (fight.player > 0) {
      const state = attack(fight, entry, key, false, false, stage, time)
      entry = state.entry
      fight = state.fight
    }
  }
  for (let i = 0; i < text.length && fight.enemy && fight.player; i++) {
    if (i > 0 && i % mistakeEvery === 0) {
      press('!')
      press('Backspace')
    }
    press(text[i])
  }
  return fight
}
describe('forest pacing', () => {
  it.each(stages)('allows a slower learner to clear easy stage $id', (stage) => {
    const fight = play(stage.id, 'easy', 12, 18)
    expect(fight.enemy).toBe(0)
    expect(fight.player).toBeGreaterThan(0)
  })
  it.each(stages)('allows 25 WPM with occasional errors on normal stage $id', (stage) => {
    expect(play(stage.id, 'normal', 25, 30).enemy).toBe(0)
  })
  it('allows the first encounter at 15 WPM on normal', () => {
    expect(play(1, 'normal', 15, 10).enemy).toBe(0)
  })
})
