import sylvan from '../assets/sylvan.png'
import slayer from '../assets/slayer.png'
import knight from '../assets/knight.png'
import archer from '../assets/archer.png'
import mage from '../assets/mage.png'
import dwarf from '../assets/dwarf.png'
import slime from '../assets/slime.png'
import goblin from '../assets/goblin.png'
import troll from '../assets/troll.png'
import elite from '../assets/elite.png'
import layout from '../assets/clips.json'

export { layout }
export const sheets = { knight, archer, mage, dwarf, slime, goblin, elite, troll }
export const artworkSheets = { ...sheets, slayer, sylvan }
export type EnemyId = keyof typeof layout.standing
export type ActorId = keyof typeof sheets
export type HeroClip = keyof typeof layout.heroes
export type EnemyClip = keyof typeof layout.enemies

function index<K extends string>(clips: Record<K, number>) {
  let offset = 0
  const ranges = {} as Record<K, { first: number; count: number }>
  for (const key in clips) {
    ranges[key] = { first: offset, count: clips[key] }
    offset += clips[key]
  }
  return ranges
}
export const playerClips = index(layout.heroes)
export const enemyClips = index(layout.enemies)
export function frame(clip: { first: number; count: number }, t: number) {
  return clip.first + Math.max(0, Math.min(clip.count - 1, Math.floor(t * clip.count)))
}
