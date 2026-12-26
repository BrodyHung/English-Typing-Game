import { create } from 'zustand'
import { initialPractice, isCode, nextExercise, type Exercise, type Practice } from '../data/exercises'
import { encounter, type Stage } from '../data/stages'
import type { HeroId, Skin, HeroArt } from '../data/heroes'
import { attack, enemyTurn, newFight, type Cue, type Fight } from '../game/combat'
import { elapsed, freeze, startText, type Clock, type Entry } from '../typing/engine'
import {
  appearance,
  equipSkin,
  finish,
  loadSave,
  writeSave,
  type Save,
  type Settings,
} from '../services/save'

type Page =
  | 'home'
  | 'practice'
  | 'stages'
  | 'records'
  | 'settings'
  | 'battle'
  | 'pause'
  | 'options'
  | 'ending'
  | 'victory'
  | 'defeat'
type Run = {
  id: number
  hero: HeroId
  art: HeroArt
  stage: Stage
  exercise: Exercise
  upcoming: Exercise
  fight: Fight
  cast?: { cue: Cue; before: number }
  entry: Entry
  clock: Clock
  leveled: boolean
}
type State = {
  page: Page
  save: Save
  warning: string
  practice: Practice
  relaxed: boolean
  run: Run | null
}
// Render events never feed back into typing or damage.
export const cues: Cue[] = []
// Only the displayed bar waits for contact. The fight already includes the damage.
export function revealImpact(cue: Cue) {
  const { run } = get()
  if (run?.cast?.cue === cue) set({ run: { ...run, cast: undefined } })
}
export const useGame = create<State>(() => ({
  page: 'home',
  ...loadSave(),
  practice: initialPractice,
  relaxed: false,
  run: null,
}))
const get = useGame.getState
const set = useGame.setState
let serial = 0
export const page = (page: Page) => set({ page })
export const choose = (patch: Partial<Practice>) => set({ practice: { ...get().practice, ...patch } })
export const mode = (relaxed: boolean) => set({ relaxed })
export const persist = (save: Save) => set({ save, warning: writeSave(save) })
export function selectHero(hero: HeroId) {
  const { run, save } = get()
  if (!run && hero !== save.hero) persist({ ...save, hero })
}
export function wear(skin: Skin) {
  const { save, run, page } = get()
  if (run || page !== 'practice') return
  const next = equipSkin(save, skin)
  if (next === save) return
  if (writeSave(next)) return '無法寫入本機，未扣款或更換造型。'
  set({ save: next, warning: '' })
}
export const configure = (patch: Partial<Settings>) => {
  const { save } = get()
  persist({ ...save, options: { ...save.options, ...patch } })
}
export function start(id: number, keepPlace = false) {
  const { save, practice, run, page: screen } = get()
  if (id < 1 || id > save.unlocked) return
  const stage = encounter(id, save.options.difficulty)
  const continuing =
    keepPlace && screen === 'victory' && run && run.entry.pos < run.entry.text.length ? run : null
  const exercise = continuing?.exercise ?? nextExercise(practice)
  const entry = startText(exercise.text)
  if (continuing) entry.pos = entry.frontier = continuing.entry.pos
  cues.length = 0
  cues.push({ action: 'walk' })
  set({
    page: 'battle',
    run: {
      id: ++serial,
      hero: save.hero,
      art: appearance(save),
      stage,
      fight: newFight(stage),
      exercise,
      upcoming: continuing?.upcoming ?? nextExercise(practice),
      entry,
      clock: { elapsed: 0, since: null },
      leveled: false,
    },
  })
}
export function pause(options = false, now = performance.now()) {
  const { run, page } = get()
  if (page === 'battle' && run)
    set({ page: options ? 'options' : 'pause', run: { ...run, clock: freeze(run.clock, now) } })
}
export function resume(now = performance.now()) {
  const { run, page } = get()
  if (run && (page === 'pause' || page === 'options')) {
    const { correct, incorrect } = run.entry.stats
    set({
      page: 'battle',
      run: { ...run, clock: { ...run.clock, since: correct + incorrect ? now : null } },
    })
  }
}
function conclude(run: Run, won: boolean, now: number) {
  const { practice, save, relaxed } = get()
  const clock = freeze(run.clock, now)
  const next = finish(
    save,
    run.stage.id,
    isCode(practice) ? 'Python' : 'English',
    won ? 'win' : 'loss',
    relaxed,
    Math.round(clock.elapsed),
    run.entry.stats,
  )
  const leveled = next.level > save.level
  const decisive = won && run.cast ? run.cast.cue : cues.at(-1)
  const queued = decisive && cues.includes(decisive)
  cues.length = 0
  if (queued) cues.push(decisive)
  cues.push({ action: won ? 'victory' : 'death', level: leveled })
  set({
    page: 'ending',
    run: { ...run, cast: won ? run.cast : undefined, clock, leveled },
    save: next,
    warning: writeSave(next),
  })
  setTimeout(
    () => {
      if (get().run?.id === run.id && get().page === 'ending') page(won ? 'victory' : 'defeat')
    },
    save.options.reduced ? 650 : 1550,
  )
}
export function leave(next: Page = 'home') {
  const { run, page, practice, relaxed, save } = get()
  if (
    run &&
    (page === 'pause' || page === 'options') &&
    run.entry.stats.correct + run.entry.stats.incorrect
  ) {
    persist(
      finish(
        save,
        run.stage.id,
        isCode(practice) ? 'Python' : 'English',
        'exit',
        relaxed,
        Math.round(run.clock.elapsed),
        run.entry.stats,
      ),
    )
  }
  cues.length = 0
  set({ page: next, run: null })
}
export function tick(now: number) {
  const { run, page, relaxed } = get()
  if (!run || page !== 'battle' || run.clock.since === null) return
  const { cue, fight } = enemyTurn(run.fight, run.stage, elapsed(run.clock, now), relaxed)
  if (cue) {
    cues.push(cue)
    if (!fight.player) conclude({ ...run, fight }, false, now)
    else set({ run: { ...run, fight } })
  }
}
export function typeKey(key: string, now = performance.now()) {
  if (key === 'Escape') {
    pause(false, now)
    return
  }
  tick(now)
  const { run, page, practice, save, relaxed } = get()
  if (page !== 'battle' || !run) return
  const { entry, fight, cue, scored } = attack(
    run.fight,
    run.entry,
    key,
    isCode(practice),
    save.options.auto,
    relaxed ? null : run.stage,
    elapsed(run.clock, now),
  )
  if (entry === run.entry) return
  if (cue?.action === 'ultimate' || cue?.counter) {
    // Skip obsolete swings during a fast burst, keeping a pending special or counter.
    const keep = cues.find((c) => c.action === (cue.counter ? 'ultimate' : 'enemy'))
    cues.length = 0
    if (keep) cues.push(keep)
  }
  if (cue) cues.push(cue)
  const clock = scored && run.clock.since === null ? { ...run.clock, since: now } : run.clock
  const next = { ...run, entry, fight, clock }
  if (cue?.action === 'ultimate') next.cast = { cue, before: run.fight.enemy }
  if (!fight.enemy || !fight.player) {
    conclude(next, !fight.enemy, now)
    return
  }
  if (entry.pos === entry.text.length) {
    next.exercise = run.upcoming
    next.upcoming = nextExercise(practice)
    next.entry = startText(next.exercise.text, entry.stats)
  }
  set({ run: next })
}
