import { axes, ink, steel, iron, ice, hide, blue, gold, jade, mix } from './pixels.mjs'

// Tubular armor and leather bindings, shaded across the length.
export function limb(g, x, y, X, Y, r, p) {
  const path = [x, y, X, Y]
  g.line(ink, path, r + 1)
  g.line(p[1], path, r)
  g.line(p[2], [x, y - 1, X, Y - 1], r - 1)
  g.line(p[3], [x - 1, y - 1, X - 1, Y - 1], Math.max(0, r - 2))
  g.line(p[4], [x - 1, y - r + 1, mix(x, X, 0.52) - 1, mix(y, Y, 0.52) - r + 1])
}
export function fist(g, x, y, p) {
  g.plate(x, y, 4, 4, p)
  for (let j = -2; j <= 2; j += 2) g.line(p[1], [x + j, y + 1, x + j, y + 2])
  g.line(p[4], [x - 2, y - 1, x, y - 1])
}
export function blade(g, x, y, angle, size = 35, p = steel, guard = gold) {
  const a = axes(x, y, angle)
  const tip = a(size)
  g.line(ink, [...a(-8), ...a(8)], 2)
  g.line(hide[2], [...a(-7), ...a(6)], 1)
  g.plate(...a(-7), 2, 2, guard)
  g.poly(p[2], [...a(4, -3), ...a(size - 7, -2), ...tip, ...a(size - 7, 2), ...a(4, 3)], ink)
  g.poly(p[4], [...a(5, -2), ...a(size - 8, -1), ...a(size - 2), ...a(5)])
  g.line(p[5], [...a(9, -2), ...a(size - 9, -2), ...a(size - 1)])
  g.line(p[3], [...a(8, 1), ...a(size - 8, 1)])
  g.line(p[5], [...a(14, 1), ...a(18, -1)])
  g.line(p[4], [...a(19, 1), ...a(23, -1)])
  g.line(ink, [...a(7, -7), ...a(4, -5), ...a(4, 5), ...a(7, 7)], 1)
  g.line(guard[3], [...a(7, -7), ...a(4, -5), ...a(4, 5), ...a(7, 7)])
  g.diamond(...a(5), 3, guard)
  g.dot(...a(5), ice[3])
  return tip
}
export function buckler(g, x, y, width = 12, p = blue) {
  for (let k = 0; k < 4; k++) {
    const w = width - k,
      h = 15 - k
    g.poly([ink, gold[2], gold[4], p[0]][k], [
      x - w,
      y - 10 + k,
      x + 1,
      y - h,
      x + w,
      y - 10 + k,
      x + w - 1,
      y + 3,
      x + w - 4,
      y + 9 - k,
      x - 1,
      y + h,
      x - w + 2,
      y + 7 - k,
    ])
  }
  const w = width - 4
  g.poly(p[2], [
    x - w,
    y - 7,
    x + 1,
    y - 10,
    x + w,
    y - 6,
    x + w - 1,
    y + 3,
    x,
    y + 10,
    x - w + 1,
    y + 5,
  ])
  g.poly(p[3], [x - w, y - 7, x + 1, y - 10, x, y + 8, x - w + 1, y + 4])
  g.line(p[4], [x - w + 1, y - 6, x, y - 9, x + w - 1, y - 6])
  g.poly(gold[3], [
    x,
    y - 6,
    x + 2,
    y - 2,
    x + 5,
    y,
    x + 1,
    y + 1,
    x,
    y + 7,
    x - 1,
    y + 1,
    x - 5,
    y,
    x - 2,
    y - 2,
  ])
  g.line(gold[5], [x - 4, y, x, y - 1, x, y - 5])
  g.line(gold[5], [x - width + 1, y - 9, x + 1, y - 14, x + 4, y - 12])
  g.dot(x, y, ice[5])
}
export function bow(g, x, y, angle, pull, armed) {
  const a = axes(x, y, angle)
  const tip = 5 - pull * 0.33
  g.line(steel[4], [...a(tip, -24), ...a(-pull, 0), ...a(tip, 24)])
  for (const sign of [-1, 1]) {
    const arc = [
      ...a(0),
      ...a(2, sign * 7),
      ...a(6, sign * 13),
      ...a(tip - 3, sign * 20),
      ...a(tip, sign * 24),
    ]
    g.line(ink, arc, 2)
    g.line(hide[3], arc, 1)
    g.line(gold[4], arc)
    g.poly(
      gold[3],
      [...a(0, sign * 4), ...a(7, sign * 9), ...a(9, sign * 15), ...a(3, sign * 11)],
      gold[1],
    )
    g.line(gold[5], [...a(2, sign * 6), ...a(6, sign * 9), ...a(8, sign * 13)])
    g.diamond(...a(3, sign * 8), 2, jade)
  }
  if (armed) {
    const point = 31 - pull
    g.line(ink, [...a(-pull - 2), ...a(point)], 1)
    g.line(gold[4], [...a(-pull - 2), ...a(point)])
    for (const s of [-1, 1])
      g.poly(
        jade[4],
        [...a(-pull, 0), ...a(-pull - 4, s * 3), ...a(-pull + 1, s * 3), ...a(-pull + 5, 0)],
        jade[2],
      )
    g.poly(jade[4], [...a(point - 4, -3), ...a(point + 3), ...a(point - 4, 3)], jade[0])
    g.line('ffffff', [...a(point - 3), ...a(point + 2)])
  }
}
export function staff(g, x, y, angle, phase) {
  const a = axes(x, y, angle)
  g.line(ink, [...a(-24), ...a(24)], 2)
  g.line(hide[3], [...a(-24), ...a(24)], 1)
  g.line(gold[4], [...a(-22, -1), ...a(24, -1)])
  for (const u of [-23, 10, 14]) g.diamond(...a(u), 2, gold)
  for (const s of [-1, 1]) {
    const arc = [...a(16), ...a(21, s * 7), ...a(27, s * 8), ...a(30, s * 5)]
    g.line(ink, arc, 2)
    g.line(gold[2], arc, 1)
    g.line(gold[4], arc)
  }
  g.diamond(...a(25), 7, ice)
  g.line(ice[5], [...a(30), ...a(26, -3), ...a(24, -3)])
  g.diamond(...a(18), 3, gold)
  g.dot(...a(25 + Math.sin(phase) * 4), ice[5])
}
export function mallet(g, x, y, angle) {
  const a = axes(x, y, angle)
  g.line(ink, [...a(-10), ...a(25)], 3)
  g.line(hide[2], [...a(-10), ...a(25)], 2)
  g.line(hide[4], [...a(-10, -1), ...a(25, -1)])
  for (const i of [-10, 6, 10, 14]) g.line(gold[3], [...a(i, -2), ...a(i, 2)])
  const panel = (l, t, r, b, c, edge) =>
    g.poly(c, [...a(l, t), ...a(r, t), ...a(r, b), ...a(l, b)], edge)
  panel(15, -12, 32, 12, iron[1], ink)
  panel(16, -11, 30, 10, iron[3])
  panel(17, -9, 28, 9, iron[2])
  for (const s of [-1, 1]) {
    panel(14, s * 9, 32, s * 13, steel[2], ink)
    g.line(steel[4], [...a(15, s * 11), ...a(28, s * 11)])
    panel(15, s * 6, 31, s * 8, gold[2], gold[1])
    g.line(gold[4], [...a(16, s * 7), ...a(28, s * 7)])
  }
  g.line(steel[4], [...a(30, -6), ...a(30, 6)])
  g.diamond(...a(23), 6, gold)
  g.diamond(...a(23), 3, iron)
  g.dot(...a(23), 'fff77b')
}
