export type Metrics = {
  correct: number
  fresh: number
  incorrect: number
  combo: number
  best: number
  errors: Record<string, number>
}
export const blankMetrics = (): Metrics => ({
  correct: 0,
  fresh: 0,
  incorrect: 0,
  combo: 0,
  best: 0,
  errors: {},
})
export const startText = (text: string, stats = blankMetrics()) => ({
  text,
  pos: 0,
  frontier: 0,
  wrong: '',
  stats,
})
export type Entry = ReturnType<typeof startText>
export function accept(state: Entry, key: string, python: boolean, autoIndent: boolean) {
  const { pos, frontier, stats, text } = state
  const result = { entry: state, fresh: false, scored: false, boundary: false }
  if (key === 'Backspace') {
    if (state.wrong || pos > 0) result.entry = { ...state, wrong: '', pos: state.wrong ? pos : pos - 1 }
    return result
  }
  if (state.wrong || pos >= text.length || (key.length !== 1 && key !== 'Enter' && key !== 'Tab'))
    return result
  const value = key === 'Tab' ? '    ' : key === 'Enter' ? '\n' : key
  result.scored = true
  if (!text.startsWith(value, pos)) {
    const expected = text[pos]
    const errors = { ...stats.errors, [expected]: (stats.errors[expected] || 0) + 1 }
    result.entry = {
      ...state,
      wrong: key,
      stats: { ...stats, incorrect: stats.incorrect + 1, combo: 0, errors },
    }
    return result
  }
  let end = pos + value.length
  result.fresh = end > frontier
  if (python && autoIndent && key === 'Enter') {
    while (text[end] === ' ') end++
  }
  const combo = stats.combo + Number(result.fresh)
  result.entry = {
    ...state,
    pos: end,
    frontier: Math.max(frontier, end),
    stats: {
      ...stats,
      correct: stats.correct + 1,
      fresh: stats.fresh + Number(result.fresh),
      combo,
      best: Math.max(stats.best, combo),
    },
  }
  result.boundary =
    end === text.length || (python ? text[end] === '\n' : /\S/.test(value) && /\s/.test(text[end]))
  return result
}

export type Clock = { elapsed: number; since: number | null }
export const elapsed = (clock: Clock, now: number) =>
  clock.elapsed + (clock.since === null ? 0 : Math.max(0, now - clock.since))
export const freeze = (clock: Clock, now: number): Clock => ({
  elapsed: elapsed(clock, now),
  since: null,
})

export function rates(correct: number, incorrect: number, ms: number) {
  const unit = ms > 0 ? 60000 / ms : 0
  return {
    wpm: Math.round((correct * unit) / 5),
    cpm: Math.round(correct * unit),
    raw: Math.round(((correct + incorrect) * unit) / 5),
    accuracy: correct + incorrect ? Math.round((correct * 1000) / (correct + incorrect)) / 10 : 100,
  }
}
