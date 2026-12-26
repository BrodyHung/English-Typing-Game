export const balance = {
  health: 100,
  baseDamage: 2,
  burst: 6,
  ultimateEvery: 20,
  ultimateBonus: 16,
  empoweredEvery: 100,
  empoweredBonus: 32,
  counterRatio: 0.2,
  counterRecoveryMs: 1200,
  multipliers: [
    [100, 2],
    [50, 1.5],
    [20, 1.2],
    [0, 1],
  ] as const,
  prepareMs: 1050,
  xpBase: 100,
  xpStep: 35,
  scorePerHit: 10,
  scorePerCombo: 3,
  errorPenalty: 5,
  difficulty: {
    easy: { label: '簡單', period: 1.65, damage: 0.55 },
    normal: { label: '普通', period: 1, damage: 1 },
    hard: { label: '困難', period: 0.78, damage: 1.25 },
  },
}
export type Difficulty = keyof typeof balance.difficulty
export const xpNeeded = (level: number) => balance.xpBase + (level - 1) * balance.xpStep
