import type Phaser from 'phaser'
type Brush = Phaser.GameObjects.Graphics
// A thin leading edge, a warm core, and a dissolving trailing arc.
export function sweep(
  g: Brush,
  x: number,
  y: number,
  h: number,
  t: number,
  dir: number,
  color: number,
  double: boolean,
  quiet: boolean,
) {
  if (t < 0.26 || t > 0.79) return
  const s = Math.max(1, Math.round(h / 175))
  for (let j = 0; j < (double && !quiet ? 2 : 1); j++) {
    const u = (t - 0.26 - j * 0.105) / 0.42
    if (u < 0 || u > 1) continue
    const radius = h * (double ? 0.249 : 0.209) * (j ? 0.85 : 1)
    const edge: [number, number, number][] = []
    for (let k = 0; k < 95; k++) {
      const f = k / 94,
        age = u * 1.86 - f
      if (age < 0 || age > 0.84) continue
      const a = -2.26 + f * 3.72
      const px = Math.round((x + dir * radius * Math.cos(a)) / s) * s
      const py = Math.round((y + (j ? -1 : 1) * radius * Math.sin(a)) / s) * s
      const width = Math.ceil((quiet ? 1.5 : 5) * Math.sin(f * Math.PI) * (1 - age))
      g.fillStyle(color, 0.82 - age * 0.78).fillRect(
        px - s * width,
        py - s * width,
        s * width * 2,
        s * width * 2,
      )
      if (age < 0.61) edge.push([px, py, age])
      if (!quiet && k % 7 === 0)
        g.fillStyle(color, 1 - age).fillRect(px + dir * 9 * s, py - 6 * s, s * 2, s * 2)
    }
    for (const [px, py, age] of edge)
      g.fillStyle(0xfffee6, 1 - age).fillRect(px - s, py - s, s * 2, s * 2)
  }
}
// Trace the short blade along the thrust axis, then let the tip outrun its trail.
export function thrust(
  g: Brush,
  x: number,
  y: number,
  h: number,
  t: number,
  color: number,
  boost: boolean,
  quiet: boolean,
) {
  const u = (t - 0.33) / 0.32
  if (u <= 0 || u >= 1) return
  const s = Math.max(1, Math.round(h / 180))
  const head = x + h * (-0.15 + 0.31 * Math.min(u * 2, 1))
  const tail = head - h * 0.44 * (1 - u)
  const fade = Math.sin(Math.PI * u)
  const r = (quiet ? 1 : boost ? 5 : 3) * s * fade
  g.fillStyle(color, 0.82 * fade).fillTriangle(tail, y, head - h * 0.1, y - r, head + h * 0.055, y)
  g.fillTriangle(tail, y, head - h * 0.1, y + r, head + h * 0.055, y)
  g.fillStyle(0xffebcc, fade).fillRect(tail, y - s, head - tail, s * 2)
  if (quiet) return
  for (let i = 0; i < 8; i++) {
    const yy = y + (i % 2 ? -1 : 1) * s * (i + 2) * fade
    const xx = head - ((i * 17) % 11) * 0.023 * h
    g.fillStyle(i % 3 ? color : 0xffdb9d, fade).fillRect(xx, yy, h * (0.03 + 0.014 * i) * fade, s)
  }
}
// The troll's timber club lands near the front boot on the fifth frame.
export function clubImpact(g: Brush, x: number, base: number, h: number, t: number, quiet: boolean) {
  if (t < 0.4 || t >= 0.94) return
  const u = (t - 0.4) / 0.54
  const radius = h * (0.045 + 0.28 * Math.sqrt(u))
  const s = Math.max(1, Math.round(h / 165))
  g.lineStyle(s * 2, 0xffce78, 0.86 * (1 - u)).strokeEllipse(x, base, 2 * radius, radius * 0.24)
  if (quiet) return
  for (let j = 0; j < 12; j++) {
    const speed = 0.35 + ((j * 7) % 11) / 12
    const dx = (j % 2 ? 1 : -1) * h * speed * (0.05 + 0.25 * u)
    const dy = h * (0.11 + 0.095 * Math.cos(j * 5)) * 4 * u * (1 - u)
    const px = Math.round((x + dx) / s) * s,
      py = Math.round((base - dy) / s) * s
    const r = s * (1 + (j % 3))
    g.fillStyle(0x231c2c, 1 - u).fillRect(px - r, py - r, 2 * r, 2 * r)
    g.fillStyle(0xb48e67, 1 - u).fillRect(px - r, py - r, 2 * r - s, r)
    g.fillStyle(0xffdd9b, 1 - u).fillRect(px - r, py - r, s, s)
  }
}
export function sigil(
  g: Brush,
  x: number,
  y: number,
  h: number,
  time: number,
  color: number,
  alpha: number,
) {
  const r = h * 0.235
  g.lineStyle(2, color, 0.82 * alpha).strokeEllipse(x, y, r * 2, r * 0.36)
  g.lineStyle(1, 0xfff6c9, 0.85 * alpha).strokeEllipse(x, y, r * 1.74, r * 0.31)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6 + time
    const dx = r * Math.cos(a),
      dy = r * 0.18 * Math.sin(a)
    g.fillStyle(i % 3 ? color : 0xfff8bc, 0.95 * alpha).fillRect(x + dx - 2, y + dy - 2, 5, 5)
    if (i % 2 === 0) {
      const b = a + (Math.PI * 2) / 3
      g.lineStyle(1, color, 0.72 * alpha).lineBetween(
        x + dx,
        y + dy,
        x + r * Math.cos(b),
        y + r * 0.18 * Math.sin(b),
      )
    }
  }
}
export function flare(g: Brush, x: number, y: number, h: number, age: number, color: number) {
  if (age < 0 || age >= 1) return
  const a = Math.sqrt(age)
  for (let i = 0; i < 12; i++) {
    const angle = (i * Math.PI) / 6 - 0.43
    const dx = Math.cos(angle),
      dy = Math.sin(angle)
    const start = h * 0.14 * age,
      end = h * (i % 3 ? 0.152 : 0.265) * a
    const size = h * (i % 3 ? 0.013 : 0.027) * (1 - age)
    g.fillStyle(i % 2 ? 0xfffee3 : color, 1 - age * 0.9).fillTriangle(
      x + dx * start - dy * size,
      y + dy * start + dx * size,
      x + dx * start + dy * size,
      y + dy * start - dx * size,
      x + dx * end,
      y + dy * end,
    )
  }
}
