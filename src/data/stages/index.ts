import { balance, type Difficulty } from '../balance'

export const species = {
  slime: '森林史萊姆',
  goblin: '哥布林戰士',
  troll: '遠古森林巨魔',
}
export type Species = keyof typeof species
const counterDamage = (power: number) => Math.max(1, Math.round(power * balance.counterRatio))
export type Stage = {
  id: number
  title: string
  kind: Species
  hp: number
  period: number
  power: number
  counter: number
  xp: number
  gold: number
  elite: boolean
  boss: boolean
  name: string
}

function stage(
  id: number,
  title: string,
  kind: Species,
  hp: number,
  seconds: number,
  power: number,
  xp: number,
  gold: number,
): Stage {
  return {
    id,
    title,
    kind,
    hp,
    period: seconds * 1000,
    power,
    counter: counterDamage(power),
    xp,
    gold,
    elite: id === 5,
    boss: id === 10,
    name: (id === 5 ? '精英・' : '') + species[kind],
  }
}
export const stages = [
  stage(1, '林間小徑', 'slime', 120, 12, 9, 40, 15),
  stage(2, '苔石溪畔', 'slime', 170, 12, 10, 45, 20),
  stage(3, '守望哨塔', 'goblin', 210, 12, 11, 55, 25),
  stage(4, '薄霧棧道', 'goblin', 250, 12, 11, 60, 30),
  stage(5, '斷橋哨兵', 'goblin', 340, 14, 13, 95, 50),
  stage(6, '螢光林地', 'slime', 320, 12, 10, 75, 35),
  stage(7, '暮色隘口', 'goblin', 360, 12, 11, 80, 40),
  stage(8, '繁根深谷', 'slime', 400, 13, 11, 90, 45),
  stage(9, '古樹祭壇', 'goblin', 450, 13, 12, 100, 55),
  stage(10, '森之王座', 'troll', 620, 24, 16, 200, 120),
]
export function encounter(id: number, difficulty: Difficulty) {
  const s = stages[id - 1]
  const d = balance.difficulty[difficulty]
  const power = Math.round(s.power * d.damage)
  return {
    ...s,
    period: Math.round(s.period * d.period),
    power,
    counter: difficulty === 'easy' ? 1 : counterDamage(power),
  }
}
