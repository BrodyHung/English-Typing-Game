import { ink, steel, iron, silk, jade, ice, gold, hide, blue } from './pixels.mjs'

const hair = ['2d1437', '562b78', '8649c1', 'bc83f5', 'ebc6ff', 'fff5ff']
const beard = ['390f1b', '6d1c18', 'ac3715', 'e45e1b', 'ff9e33', 'ffde86']

export function helm(g, x, y, flow, phase, bow, dwarf) {
  const p = dwarf ? iron : steel
  if (!dwarf) {
    // The plume breaks into two ribbons. The ends lag the crown.
    const end = y - 9 - flow * 0.34 + Math.sin(phase) * 2
    const X = x - 26 - flow * 0.25
    g.poly(
      gold[1],
      [
        x - 1,
        y - 7,
        x - 4,
        y - 15,
        x - 9,
        y - 18,
        x - 15,
        y - 17,
        X + 4,
        end - 4,
        X,
        end - 6,
        X + 2,
        end - 2,
        X - 3,
        end - 3,
        X + 3,
        end + 3,
        X + 10,
        end + 4,
        X + 19,
        y - 10,
      ],
      ink,
    )
    g.poly(gold[3], [
      x - 3,
      y - 9,
      x - 5,
      y - 15,
      x - 11,
      y - 17,
      x - 16,
      y - 15,
      X + 6,
      end - 1,
      X,
      end - 3,
      X + 5,
      end + 2,
      X + 11,
      end + 1,
      x - 10,
      y - 12,
    ])
    g.line(gold[5], [x - 5, y - 15, x - 10, y - 17, x - 14, y - 16, X + 9, end - 3])
    g.line(gold[2], [x - 8, y - 13, x - 13, y - 14, X + 8, end + 1, X + 5, end + 1])
    g.plate(x - 3, y - 10, 4, 4, gold)
  }
  const r = dwarf ? 12 : 10
  g.plate(x, y, r, 10, p)
  g.line(p[5], [x - 7, y - 5, x - 4, y - 8, x, y - 9, x + 3, y - 8])
  g.line(p[1], [x, y - 9, x + 3, y - 6, x + 4, y - 2])
  g.line(gold[3], [x + 1, y - 9, x + 4, y - 6, x + 5, y - 2])
  if (dwarf) {
    g.poly(hide[3], [x - 6, y - 2, x + 11, y - 3, x + 12, y + 7, x + 4, y + 11, x - 6, y + 6], ink)
    g.box(x - 10, y - 3, 23, 4, gold[1])
    g.box(x - 10, y - 3, 22, 2, gold[3])
    for (let j = -8; j <= 10; j += 4) g.dot(x + j, y - 2, gold[5])
    g.diamond(x + 4, y - 2, 4, gold)
    g.box(x + 2, y + 1, 9, 3, ink)
    g.box(x + 4, y + 2, 2, 1, ice[4])
    g.dot(x + 10, y + 2, ice[4])
    g.plate(x - 7, y + 3, 5, 6, iron)
    g.plate(x - 7, y + 3, 3, 3, gold)
    g.poly(
      beard[1],
      [
        x - 4,
        y + 1,
        x + 1,
        y + 5,
        x + 10,
        y + 4,
        x + 14,
        y + 8,
        x + 12,
        y + 15,
        x + 8,
        y + 22,
        x + 4,
        y + 19,
        x + 3,
        y + 22,
        x - 4,
        y + 15,
        x - 6,
        y + 8,
      ],
      ink,
    )
    for (let j = 0; j < 3; j++) {
      const bx = x - 3 + j * 6
      const end = bx + 3 + Math.sin(phase + j) * 1.3,
        yy = y + (j === 1 ? 20 : 16)
      g.line(beard[2], [bx, y + 6, bx, y + 10, end, yy], 2)
      g.line(beard[4], [bx - 1, y + 7, bx, y + 11, end - 1, yy - 1])
      g.line(gold[1], [end - 2, yy - 2, end + 2, yy - 3], 1)
      g.line(gold[4], [end - 2, yy - 2, end + 2, yy - 3])
    }
    g.plate(x + 8, y + 5, 4, 3, hide)
    g.line(beard[2], [x + 14, y + 9, x + 8, y + 7, x + 1, y + 10, x - 3, y + 9], 2)
    g.line(beard[4], [x + 13, y + 8, x + 8, y + 6, x + 1, y + 9, x - 3, y + 8])
    return
  }
  const v = y + bow
  g.poly(
    p[2],
    [x - 6, y - 2, x + 9, v - 4, x + 12, v - 2, x + 11, v + 6, x + 6, v + 10, x - 4, y + 7],
    ink,
  )
  g.poly(p[4], [x - 3, y - 2, x + 8, v - 3, x + 10, v + 6, x + 6, v + 8, x + 3, v + 4])
  g.poly(ink, [x - 4, y - 1, x + 6, v - 2, x + 11, v - 2, x + 11, v + 1, x + 4, v + 3, x - 3, y + 2])
  g.line(ice[3], [x + 1, v, x + 5, v + 1, x + 10, v - 1])
  g.box(x + 4, v, 3, 1, 'ffffff')
  g.line(p[5], [x - 5, y - 2, x + 6, v - 3, x + 11, v - 3])
  for (let j = 0; j < 3; j++) g.line(p[1], [x + 3 + j * 2, v + 4, x + 4 + j * 2, v + 6])
  g.line(gold[3], [x - 3, y + 6, x + 6, v + 9, x + 10, v + 6])
  g.plate(x - 6, y + 1, 4, 5, gold)
  g.diamond(x - 6, y, 3, blue)
}

export function caster(g, x, y, flow, phase, bow, mage, shut) {
  const p = mage ? silk : jade,
    b = mage ? hair : gold
  if (mage) {
    for (let j = 0; j < 4; j++) {
      const dx = flow * 0.6 + j * 3,
        dy = Math.sin(phase + j) * 3
      const lock = [
        x - 5,
        y - 2,
        x - 9,
        y + 4,
        x - 8 - dx,
        y + 8 + j * 3,
        x - 15 - dx,
        y + 12 + j * 3 + dy,
        x - 20 - dx,
        y + 10 + j * 3 + dy,
      ]
      g.line(ink, lock, 4)
      g.line(b[2], lock, 3)
      g.line(b[3], lock, 2)
      g.line(
        b[4],
        lock.map((v, k) => (k % 2 ? v - 1 : v)),
      )
    }
  } else {
    const path = [x - 6, y + 4]
    for (let j = 1; j < 7; j++) {
      const xx = x - 6 - j * 2.6 - Math.sin(phase - j * 0.6) * 2 - flow * j * 0.095
      const yy = y + 3 + j * 4 - flow * j * 0.08
      path.push(xx, yy)
      g.plate(xx, yy, 4, 4, b)
      g.line(b[5], [xx - 1, yy - 2, xx + 2, yy])
    }
    g.diamond(path.at(-2), path.at(-1), 4, jade)
    g.line(b[3], [path.at(-2) - 1, path.at(-1) + 3, path.at(-2) - 4, path.at(-1) + 6], 1)
    g.poly(
      p[2],
      [
        x - 12,
        y + 5,
        x - 16 - flow * 0.36,
        y - 5,
        x - 21 - flow * 0.42,
        y - 5,
        x - 12,
        y - 10,
        x - 4,
        y - 12,
        x + 5,
        y - 10,
        x + 10,
        y - 5,
        x + 11,
        y - 2,
        x,
        y + 3,
      ],
      ink,
    )
    g.line(p[4], [x - 16, y - 7, x - 7, y - 11, x, y - 10])
    g.line(gold[3], [x - 11, y - 7, x - 7, y - 9, x + 2, y - 9, x + 9, y - 3])
  }
  g.oval(x, y + 1, 10, 9, ink)
  g.oval(x, y + 1, 9, 8, b[2])
  const v = y + bow
  g.poly(
    'c66649',
    [
      x - 4,
      y - 4,
      x + 9,
      v - 3,
      x + 10,
      v + 2,
      x + 11,
      v + 4,
      x + 8,
      v + 9,
      x + 4,
      v + 10,
      x - 3,
      y + 7,
    ],
    ink,
  )
  g.poly('ffce8d', [
    x,
    y - 1,
    x + 8,
    v - 2,
    x + 9,
    v + 3,
    x + 10,
    v + 4,
    x + 7,
    v + 8,
    x + 3,
    v + 8,
    x,
    v + 5,
  ])
  if (!mage) {
    g.poly('f3a364', [x, y + 2, x - 14, y - 1, x - 10, y + 4, x - 2, y + 7], ink)
    g.line('ad4936', [x - 10, y + 1, x - 3, y + 4])
    g.diamond(x - 4, y + 6, 2, gold)
  }
  g.line(ink, [x + 2, v + 1, x + 6, v + 2, x + 8, v + 1])
  if (!shut) {
    g.box(x + 3, v + 2, 5, 4, 'fff1da')
    g.box(x + 5, v + 2, 3, 4, ink)
    g.box(x + 5, v + 5, 2, 1, mage ? ice[3] : jade[4])
    g.line(hide[2], [x + 3, v - 1, x + 7, v])
    g.box(x + 1, v + 5, 2, 1, 'ef8866')
    g.dot(x + 6, v + 2, 'ffffff')
  }
  g.dot(x + 8, v + 6, hide[2])
  g.poly(
    b[3],
    [
      x - 8,
      y - 4,
      x + 7,
      v - 5,
      x + 2,
      v,
      x - 1,
      y + 1,
      x + 1,
      y + 7,
      x - 4,
      y + 5,
      x - 6,
      y + 11,
      x - 8,
      y + 4,
    ],
    b[1],
  )
  g.line(b[4], [x + 1, y - 3, x - 4, y + 1, x - 3, y + 4])
  g.line(b[5], [x - 5, y + 1, x - 4, y, x - 3, y])
  g.line(b[2], [x - 6, y + 3, x - 5, y + 6, x - 5, y + 8])
  if (mage) {
    const peak = x - 16 - flow * 0.4
    g.poly(
      p[1],
      [
        x - 12,
        y - 4,
        x - 7,
        y - 14,
        x - 12,
        y - 15,
        peak,
        y - 12,
        x - 12,
        y - 20,
        x - 4,
        y - 22,
        x + 3,
        y - 17,
        x + 10,
        y - 4,
      ],
      ink,
    )
    g.poly(p[3], [
      x - 7,
      y - 5,
      x - 4,
      y - 14,
      x - 7,
      y - 18,
      x - 10,
      y - 19,
      x - 4,
      y - 21,
      x,
      y - 18,
      x + 5,
      y - 8,
    ])
    g.line(p[4], [x - 10, y - 19, x - 5, y - 21, x - 1, y - 18])
    g.line(gold[3], [x - 10, y - 8, x + 4, y - 10, x + 7, y - 8], 1)
    g.poly(
      p[2],
      [
        x - 19,
        y + 1,
        x - 10,
        y - 6,
        x + 4,
        v - 9,
        x + 16,
        v - 6,
        x + 18,
        v - 3,
        x + 5,
        v - 4,
        x - 10,
        y + 1,
        x - 18,
        y + 4,
      ],
      ink,
    )
    g.line(p[4], [x - 17, y + 1, x - 10, y - 4, x + 6, v - 8, x + 13, v - 6])
    g.line(gold[4], [x - 17, y + 3, x - 7, y - 1, x + 6, v - 5, x + 16, v - 4])
    g.diamond(peak, y - 11, 3, gold)
    g.diamond(x + 1, y - 11, 5, gold)
    g.line(gold[5], [x - 3, y - 11, x + 5, y - 11])
    g.line(gold[5], [x + 1, y - 16, x + 1, y - 7])
  } else {
    g.poly(p[1], [
      x - 13,
      y - 4,
      x - 9,
      y - 10,
      x + 3,
      y - 10,
      x + 11,
      v - 3,
      x + 3,
      y - 5,
      x - 6,
      y - 1,
      x - 10,
      y + 1,
    ])
    g.line(gold[4], [x - 8, y - 1, x + 3, y - 6, x + 10, v - 3])
    g.diamond(x - 6, y - 3, 3, gold)
    g.dot(x - 6, y - 3, jade[4])
  }
}
