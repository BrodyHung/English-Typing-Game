import { balance } from '../data/balance'
import type { Stage } from '../data/stages'
import { accept, type Entry } from '../typing/engine'

export type Action =
  | 'walk'
  | 'strike'
  | 'heavy'
  | 'skill'
  | 'ultimate'
  | 'prepare'
  | 'enemy'
  | 'block'
  | 'victory'
  | 'death'
export type Cue = {
  action: Action
  damage?: number
  milestone?: number
  level?: boolean
  counter?: boolean
}
export const newFight = (stage: Stage) => ({
  player: balance.health,
  enemy: stage.hp,
  nextHit: stage.period,
  preparing: false,
  bank: 0,
  count: 0,
})
export type Fight = ReturnType<typeof newFight>
export function multiplier(combo: number) {
  return balance.multipliers.find(([threshold]) => combo >= threshold)?.[1] ?? 1
}
export function attack(
  fight: Fight,
  entry: Entry,
  key: string,
  python: boolean,
  auto: boolean,
  opponent: Stage | null,
  ms: number,
) {
  const result = accept(entry, key, python, auto)
  let cue: Cue | undefined
  // A locked cursor ignores further keys until correction. Only the original miss scores.
  if (opponent && result.scored && result.entry.wrong && fight.player && fight.enemy) {
    const damage = opponent.counter
    fight = {
      ...fight,
      player: Math.max(0, fight.player - damage),
      preparing: false,
      nextHit: Math.max(fight.nextHit, ms + balance.counterRecoveryMs + balance.prepareMs),
    }
    cue = { action: 'enemy', damage, counter: true }
  }
  if (result.fresh) {
    const combo = result.entry.stats.combo
    const bank = fight.bank + Math.round(10 * balance.baseDamage * multiplier(combo))
    const count = fight.count + 1
    const ultimate = combo % balance.ultimateEvery === 0
    const milestone = ultimate || multiplier(combo) !== multiplier(combo - 1)
    if (result.boundary || count >= balance.burst || milestone) {
      const bonus = combo % balance.empoweredEvery === 0 ? balance.empoweredBonus : balance.ultimateBonus
      const damage = Math.round(bank / 10) + (ultimate ? bonus : 0)
      cue = {
        action: ultimate
          ? 'ultimate'
          : python && result.boundary
            ? 'skill'
            : count >= balance.burst
              ? 'heavy'
              : 'strike',
        damage,
        milestone: milestone ? combo : undefined,
      }
      fight = { ...fight, enemy: Math.max(0, fight.enemy - damage), count: 0, bank: 0 }
    } else fight = { ...fight, count, bank }
  }
  return { ...result, fight, cue }
}
export function enemyTurn(fight: Fight, stage: Stage, ms: number, relaxed: boolean) {
  if (relaxed || !fight.player || !fight.enemy) return { fight }
  if (ms >= fight.nextHit) {
    return {
      fight: {
        ...fight,
        player: Math.max(0, fight.player - stage.power),
        preparing: false,
        nextHit: ms + stage.period,
      },
      cue: { action: 'enemy', damage: stage.power } as Cue,
    }
  }
  if (!fight.preparing && ms >= fight.nextHit - balance.prepareMs) {
    return { fight: { ...fight, preparing: true }, cue: { action: 'prepare' } as Cue }
  }
  return { fight }
}
