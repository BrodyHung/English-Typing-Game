import type Phaser from 'phaser'

type Brush = Phaser.GameObjects.Graphics
type Ranged = 'sylvan' | 'archer' | 'mage'

function star(g: Brush, x: number, y: number, r: number, color: number) {
  g.fillStyle(color, 1)
  for (const sign of [-1, 1]) {
    g.fillTriangle(x - r * 0.3, y, x + r * 0.3, y, x, y + sign * r)
    g.fillTriangle(x, y - r * 0.24, x, y + r * 0.24, x + sign * r * 0.82, y)
  }
  g.fillStyle(0xffffff).fillRect(x - r * 0.16, y - r * 0.16, r * 0.32, r * 0.32)
}

// A flight departs the weapon on the release cel. Height is relative to the scene.
export const releaseTime = 0.29
export const arrivalTime = 0.65
export function missile(
  g: Brush,
  kind: Ranged,
  t: number,
  origin: number,
  ground: number,
  target: number,
  targetY: number,
  h: number,
  enhanced: boolean,
  quiet: boolean,
) {
  const magic = kind === 'mage'
  const sylvan = kind === 'sylvan'
  const shade = sylvan ? 0xbdff58 : magic ? 0x9871ff : 0x58ffab
  const light = sylvan ? 0xffef9e : magic ? 0x79f7ff : 0xcfffd6
  const launchX = origin + h * (sylvan ? 0.215 : magic ? 0.26 : 0.168)
  const launchY = ground - h * (sylvan ? 0.335 : magic ? 0.327 : 0.303)
  const size = enhanced ? 1.32 : 1
  const u = (t - releaseTime) / (arrivalTime - releaseTime)
  if (u < 0) {
    if (!quiet) {
      const x = origin + h * (magic ? 0.204 : 0.209)
      const y = ground - h * (magic ? 0.456 : 0.325)
      g.fillStyle(shade, 0.36).fillCircle(x, y, h * 0.069 * (1 + u))
      star(g, x, y, h * 0.055 * (1 + u), light)
    }
    return
  }
  if (u > 1) {
    const age = (u - 1) * 1.2
    if (quiet) return
    g.lineStyle(3, light, 1 - age).strokeCircle(target, targetY, h * 0.175 * age * size)
    if (magic)
      for (let i = 0; i < 7; i++) {
        const a = (i * 2 * Math.PI) / 7
        const radius = h * 0.19 * age * size
        star(
          g,
          target + radius * Math.cos(a),
          targetY + radius * Math.sin(a),
          h * 0.033 * (1 - age),
          i % 2 ? light : shade,
        )
      }
    return
  }
  const count = enhanced && !quiet ? 3 : 1
  for (let i = 0; i < count; i++) {
    const arc = sylvan
      ? [0.068, 0.168, -0.032][i]
      : i === 0
        ? magic
          ? 0.085
          : 0.025
        : i === 1
          ? 0.165
          : -0.054
    const x = launchX + (target - launchX) * u
    const y = launchY + (targetY - launchY) * u - h * arc * Math.sin(Math.PI * u)
    const slope = (targetY - launchY - h * arc * Math.PI * Math.cos(Math.PI * u)) / (target - launchX)
    const tail = h * (magic ? 0.238 : 0.177)
    g.lineStyle(quiet ? 3 : 9, shade, 0.45).lineBetween(x - tail, y - tail * slope, x, y)
    g.lineStyle(3, light, 1).lineBetween(x - tail, y - tail * slope, x, y)
    if (magic) {
      g.fillStyle(shade, 0.52).fillCircle(x, y, h * 0.055 * size)
      g.fillStyle(light, 0.85).fillCircle(x, y, h * 0.032 * size)
      star(g, x, y, h * 0.081 * size, 0xffffff)
      if (!quiet)
        for (let n = 1; n < 5; n++)
          star(
            g,
            x - (tail * n) / 4,
            y - (tail * slope * n) / 4 + h * 0.032 * Math.sin(n + u * 11),
            h * 0.022 * (1 - n / 5),
            light,
          )
    } else {
      if (sylvan && !quiet) {
        // Twin rows of leaf-shaped sparks peel off the arrow's flight path.
        for (let k = 1; k <= 5; k++) {
          const f = k / 5,
            shift = tail * f
          const ax = x - shift,
            ay = y - shift * slope
          const span = h * 0.05 * Math.sin(f * Math.PI) * Math.sin(u * Math.PI)
          for (const sign of [-1, 1]) {
            const tip = ay + sign * span
            g.fillStyle(k % 2 ? shade : light, 0.84).fillTriangle(
              ax,
              tip,
              ax - h * 0.026,
              tip + sign * h * 0.014,
              ax - h * 0.01,
              tip - sign * 2,
            )
          }
        }
      }
      g.fillStyle(sylvan ? 0xfffee0 : 0xf1fffa).fillTriangle(
        x + h * 0.04,
        y + h * 0.04 * slope,
        x - h * 0.02,
        y - h * 0.021,
        x - h * 0.02,
        y + h * 0.021,
      )
      for (const sign of [-1, 1]) {
        const baseY = y - tail * slope
        g.fillStyle(shade).fillTriangle(
          x - tail,
          baseY,
          x - tail + h * 0.035,
          baseY,
          x - tail - h * 0.021,
          baseY + sign * h * 0.023,
        )
      }
    }
  }
}

export function hammer(
  g: Brush,
  t: number,
  x: number,
  ground: number,
  h: number,
  enhanced: boolean,
  quiet: boolean,
) {
  if (t < 0.27 || t > 0.88) return
  const u = Math.min(1, (t - 0.27) / 0.18)
  const power = enhanced ? 1.28 : 1
  if (t < 0.54) {
    g.lineStyle(quiet ? 4 : 11, 0xff8c33, 0.58)
      .beginPath()
      .arc(x - h * 0.22, ground - h * 0.045, h * 0.22, -2.1, -2.1 + u * 2.1)
      .strokePath()
    g.lineStyle(3, 0xffde75, 1)
      .beginPath()
      .arc(x - h * 0.22, ground - h * 0.045, h * 0.218, -2.1, -2.1 + u * 2.1)
      .strokePath()
  }
  if (t <= 0.4) return
  const v = (t - 0.4) / 0.48
  const radius = h * 0.36 * power * Math.sqrt(v)
  g.lineStyle(4, 0xffbd4d, 1 - v).strokeEllipse(x, ground, radius * 2, radius * 0.19)
  if (quiet) return
  for (let i = -3; i <= 3; i++) {
    const px = x + (i * radius) / 4
    const height = h * 0.21 * (1 - Math.abs(i) * 0.19) * Math.sin(v * Math.PI) * power
    g.fillStyle(0xff7b32, 1 - v).fillTriangle(
      px - 8,
      ground,
      px + 8,
      ground,
      px + i * radius * 0.045,
      ground - height,
    )
    g.fillStyle(0xffeb9b, 1 - v).fillTriangle(px - 4, ground, px + 4, ground, px, ground - height * 0.73)
  }
}
