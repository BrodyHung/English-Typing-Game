import { gold, ink } from './pixels.mjs'
import { limb } from './equipment.mjs'

// Heel strike, weight, toe off and passing. Coordinates in pixels at atlas resolution.
const steps = [-1, -0.78, -0.06, 0.77, 1, 0.58, 0, -0.62]
const lifts = [0, 3, 10, 6, 0, 0, 0, 0]
export function footfall(step, span) {
  return { offset: Math.round(span * steps[step]), lift: lifts[step] }
}
const purple = ['140b26', '231234', '311b53', '512589', '9d61cd', 'efceff']
const bronze = ['130e22', '302037', '533745', '856051', 'bda39b', 'fff1bb']
const leather = ['1b1023', '341e2c', '573534', '935031', 'c17b43', 'ffc47a']
const gait = {
  mage: { r: 5, shade: purple, hip: 8, depth: 26, cap: 5 },
  archer: { r: 5, shade: leather, hip: 6, depth: 54, cap: 6 },
  dwarf: { r: 8, shade: bronze, hip: 11, depth: 38, cap: 9 },
}
export function stride(g, id, step, span, c, f, pose, near) {
  const { r, shade, hip, depth, cap } = gait[id]
  const p = near ? shade : [shade[0], shade[0], shade[1], shade[2], shade[3], shade[4]]
  const { offset, lift } = footfall(step, span)
  const sole = f - lift,
    x = c + offset
  const hx = c + (near ? -hip : hip) + pose.x,
    hy = f - depth + pose.y
  const ax = x - 2,
    ay = sole - cap
  const kx = Math.round((hx + ax) / 2 + 2 + lift * 0.72),
    ky = Math.round((hy + ay) / 2)
  const trim = near ? gold[4] : gold[2]
  const leg = p
  limb(g, hx, hy, kx, ky, r + 1, leg)
  limb(g, kx, ky, ax, ay, r, p)
  // Reflect the sky along the left bevel. Leave a dark edge on the right.
  g.line(p[2], [hx + r - 3, hy + 3, kx + r - 3, ky, ax + r - 3, ay], 1)
  g.line(p[4], [hx - 2, hy + 2, kx - 2, ky - 3])
  g.line(p[4], [kx - 2, ky + 4, ax - 2, ay - 1])
  if (near) {
    g.line(p[5], [kx - 2, ky + 4, Math.round((kx + ax) / 2) - 2, Math.round((ky + ay) / 2)])
    g.line(p[5], [hx - 1, hy + 3, Math.round((hx + kx) / 2) - 1, Math.round((hy + ky) / 2)])
  }
  const mx = Math.round((hx + kx) / 2),
    my = Math.round((hy + ky) / 2)
  if (id === 'dwarf') {
    g.plate(mx, my, r + 1, r, p)
    g.line(gold[1], [mx - r, my + 1, mx, my + 3, mx + r, my + 1], 1)
    g.line(trim, [mx - r, my, mx, my + 2, mx + r, my])
  }
  if (id === 'archer') {
    g.line(ink, [mx - r, my + 1, mx + r, my + 3], 2)
    g.line(p[2], [mx - r, my, mx + r, my + 2], 1)
    g.line(trim, [mx + 1, my, mx + 2, my + 2])
    g.poly(p[2], [kx - r - 1, ky - 4, kx + r + 1, ky - 4, kx + r, ky + 4, kx - r, ky + 5], ink)
    g.line(trim, [kx - r, ky + 3, kx + 1, ky - 3, kx + r, ky + 3])
  }
  if (id === 'archer' || id === 'dwarf') {
    g.line(gold[1], [kx - r, ky + 1, kx + r, ky - 1], 2)
    g.line(trim, [kx - r, ky, kx + r, ky - 2])
    g.line(trim, [ax - r, ay, ax, ay - 3, ax + r, ay])
  }
  if (id === 'dwarf') {
    g.plate(kx, ky, r + 1, r, p)
    g.line(trim, [kx - r + 1, ky, kx, ky - r + 1, kx + r - 1, ky - 1])
    g.dot(kx - 1, ky - r + 2, 'fff9ce')
    g.line(trim, [kx - r + 1, ky, kx, ky + r - 1, kx + r - 1, ky])
    g.diamond(kx, ky, 4, gold)
  }
  const l = x - r - 1,
    tip = x + r + 3
  g.poly(p[1], [l, sole, l, ay + 2, ax, ay - 2, x + 3, ay, tip, sole - 3, tip + 1, sole], ink)
  g.poly(p[2], [l + 1, sole - 2, ax, ay, x + 2, ay + 1, tip - 1, sole - 3, tip - 1, sole - 2])
  g.line(p[4], [l + 2, sole - 4, x - 1, ay + 1, x + 3, ay + 2, tip - 1, sole - 3])
  g.line(p[3], [l + 2, sole - 3, x, ay + 3, tip - 2, sole - 3], 1)
  if (near) g.line(p[5], [l + 3, sole - 4, x, ay + 2, x + 3, ay + 3])
  g.line(trim, [l + 1, sole - 2, tip, sole - 2])
  if (id === 'mage') g.line(trim, [l, ay - 2, x, ay - 4, x + 3, ay])
  if (near) g.line(p[5], [x - 1, ay + 1, x + 1, ay + 1])
}
