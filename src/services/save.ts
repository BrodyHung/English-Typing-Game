import { z } from 'zod'
import { xpNeeded, balance } from '../data/balance'
import { stages } from '../data/stages'
import { heroIds, artIds, outfits, ownerOf, skinPrice, type Skin, type HeroId } from '../data/heroes'
import type { Metrics } from '../typing/engine'

const count = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER)
const keyMap = z.record(z.string().length(1), count)
const totals = z.object({ correct: count, incorrect: count, best: count, ms: count, errors: keyMap })
const settings = z.object({
  difficulty: z.enum(['easy', 'normal', 'hard']),
  auto: z.boolean(),
  spaces: z.boolean(),
  reduced: z.boolean(),
  shake: z.boolean(),
  flash: z.boolean(),
  // Version 1 saves created before the soundtrack lack this preference.
  music: z.boolean().default(true),
})
// Original v1 saves and history entries predate hero selection. They all used Knight.
const hero = z.enum(heroIds).default('knight')
const ownership = z.enum(['locked', 'owned', 'equipped'])
const emptyWardrobe = { version: 1, slayer: 'locked', sylvan: 'locked' } as const
// The additive v1.6.1 field keeps the saved knight's equipment and balance.
const wardrobe = z.object({
  version: z.literal(1),
  slayer: ownership,
  sylvan: ownership.default('locked'),
})
const record = totals
  .extend({
    hero,
    slayer: z.boolean().optional(),
    art: z.enum(artIds).optional(),
    date: count,
    stage: count.min(1).max(stages.length),
    language: z.enum(['English', 'Python']),
    won: z.boolean(),
    relaxed: z.boolean(),
    score: count,
    result: z.enum(['win', 'loss', 'exit']),
  })
  .refine((h) => !h.slayer || (h.hero === 'knight' && (!h.art || h.art === 'slayer')))
  .transform(({ slayer, ...h }) => ({ ...h, art: h.art ?? (slayer ? ('slayer' as const) : h.hero) }))
  .refine(
    (h) =>
      h.art === h.hero || ((h.hero === 'archer' || h.hero === 'knight') && outfits[h.hero] === h.art),
  )
const schema = z
  .object({
    version: z.literal(1),
    hero,
    wardrobe: wardrobe.default(emptyWardrobe),
    level: count.min(1).max(100000),
    xp: count,
    gold: count,
    defeated: count,
    unlocked: count.min(1).max(stages.length),
    scores: z.array(count.nullable()).length(stages.length),
    options: settings,
    lifetime: z.object({ English: totals, Python: totals }),
    history: z.array(record).max(100),
  })
  .refine(
    (s) =>
      s.xp < xpNeeded(s.level) &&
      s.scores.slice(0, s.unlocked - 1).every((n) => n !== null) &&
      s.scores.slice(s.unlocked).every((n) => n === null),
  )
export type Save = z.infer<typeof schema>
export type Settings = Save['options']
export type Language = keyof Save['lifetime']
const blank = () => ({ correct: 0, incorrect: 0, best: 0, ms: 0, errors: {} })
export function initialSave(): Save {
  return {
    version: 1,
    hero: 'knight',
    wardrobe: { ...emptyWardrobe },
    level: 1,
    xp: 0,
    gold: 0,
    defeated: 0,
    unlocked: 1,
    scores: stages.map(() => null),
    options: {
      difficulty: 'normal',
      auto: true,
      spaces: false,
      reduced: false,
      shake: true,
      flash: true,
      music: true,
    },
    lifetime: { English: blank(), Python: blank() },
    history: [],
  }
}
export function appearance(save: Save, hero: HeroId = save.hero) {
  if (hero !== 'knight' && hero !== 'archer') return hero
  const variant = outfits[hero]
  return save.wardrobe[variant] === 'equipped' ? variant : hero
}
export function equipSkin(save: Save, skin: Skin): Save {
  const hero = ownerOf(skin)
  const variant = outfits[hero]
  const locked = save.wardrobe[variant] === 'locked'
  const price = locked && skin === variant ? skinPrice : 0
  if (save.gold < price || appearance(save) === skin) return save
  return {
    ...save,
    hero,
    gold: save.gold - price,
    wardrobe: {
      ...save.wardrobe,
      [variant]: skin === variant ? 'equipped' : locked ? 'locked' : 'owned',
    },
  }
}
export function parseSave(raw: string): Save {
  if (raw.length > 2000000) throw new Error('File too large')
  return schema.parse(JSON.parse(raw))
}
export const storageKey = 'typebound-v1'
export function loadSave() {
  try {
    const raw = localStorage.getItem(storageKey)
    return { save: raw === null ? initialSave() : parseSave(raw), warning: '' }
  } catch {
    return { save: initialSave(), warning: '無法讀取本機存檔，已載入預設資料。' }
  }
}
export function writeSave(save: Save) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(save))
    return ''
  } catch {
    return '無法寫入本機，請在設定中匯出存檔。'
  }
}
export function finish(
  save: Save,
  id: number,
  language: Language,
  result: 'win' | 'loss' | 'exit',
  relaxed: boolean,
  ms: number,
  stats: Metrics,
): Save {
  const stage = stages[id - 1]
  const won = result === 'win'
  const { correct, incorrect, best, errors } = stats
  const score = Math.max(
    0,
    stats.fresh * balance.scorePerHit + best * balance.scorePerCombo - incorrect * balance.errorPenalty,
  )
  const prior = save.lifetime[language]
  const combined = { ...prior.errors }
  for (const [key, n] of Object.entries(errors)) combined[key] = (combined[key] || 0) + n
  const lifetime = {
    ...save.lifetime,
    [language]: {
      correct: prior.correct + correct,
      incorrect: prior.incorrect + incorrect,
      best: Math.max(best, prior.best),
      ms: prior.ms + ms,
      errors: combined,
    },
  }
  const history = [
    {
      date: Date.now(),
      hero: save.hero,
      art: appearance(save),
      stage: id,
      language,
      won,
      result,
      relaxed,
      score,
      ms,
      correct,
      incorrect,
      best,
      errors,
    },
    ...save.history,
  ].slice(0, 100)
  if (!won) return { ...save, lifetime, history }
  let level = save.level,
    xp = save.xp + stage.xp
  while (xp >= xpNeeded(level)) {
    xp -= xpNeeded(level)
    level++
  }
  const scores = [...save.scores]
  scores[id - 1] = Math.max(scores[id - 1] ?? 0, score)
  return {
    ...save,
    lifetime,
    history,
    scores,
    xp,
    level,
    defeated: save.defeated + 1,
    gold: save.gold + stage.gold,
    unlocked: Math.max(save.unlocked, Math.min(stages.length, id + 1)),
  }
}
