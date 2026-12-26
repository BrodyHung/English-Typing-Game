import { readFile } from 'node:fs/promises'
import { sheet, noise, ink, iron, gold, hide, jade, ice, wine, blue, steel, silk } from './pixels.mjs'

function icon(g, key) {
  const { dot, box, line, oval, plate, diamond, poly } = g
  switch (key) {
    case 'sword':
      line(ink, [3, 17, 9, 11], 2)
      line(hide[3], [3, 17, 9, 11], 1)
      poly(steel[2], [6, 10, 14, 2, 18, 1, 17, 6, 10, 14], ink)
      poly(steel[4], [7, 10, 15, 2, 17, 2, 8, 12])
      line(steel[5], [8, 10, 15, 3])
      line(ink, [3, 9, 7, 11, 11, 15, 11, 17], 2)
      line(gold[3], [3, 9, 7, 11, 11, 15, 11, 17], 1)
      line(gold[5], [3, 8, 7, 10, 11, 14])
      diamond(7, 12, 3, blue)
      diamond(3, 17, 2, gold)
      break
    case 'shield':
      poly(gold[2], [1, 4, 10, 1, 18, 4, 17, 12, 10, 19, 3, 14], ink)
      poly(blue[2], [3, 5, 10, 3, 16, 5, 15, 12, 10, 16, 5, 12], gold[4])
      poly(blue[3], [4, 6, 9, 4, 9, 15, 5, 11])
      line(gold[5], [9, 6, 9, 13])
      line(gold[4], [6, 8, 13, 8])
      dot(10, 9, gold[5])
      break
    case 'coin':
      plate(10, 10, 9, 9, gold)
      oval(10, 10, 6, 6, gold[1])
      oval(10, 11, 5, 5, gold[3])
      diamond(10, 10, 4, gold)
      line(gold[5], [4, 7, 7, 4, 12, 4])
      box(5, 5, 2, 2, 'ffffff')
      break
    case 'gem':
      poly(silk[2], [1, 7, 5, 2, 14, 2, 18, 7, 10, 18], ink)
      poly(ice[3], [2, 7, 6, 3, 13, 3, 17, 7, 10, 16])
      poly(ice[2], [2, 7, 8, 7, 10, 16])
      poly(silk[3], [13, 7, 17, 7, 10, 16])
      poly(ice[4], [6, 7, 9, 3, 13, 7, 10, 13])
      line(ice[5], [3, 7, 16, 7])
      line(ice[5], [6, 4, 9, 4])
      dot(10, 10, ice[5])
      break
    case 'book':
      poly(hide[2], [1, 3, 10, 5, 18, 3, 18, 17, 10, 18, 1, 17], ink)
      for (const x of [2, 11]) {
        box(x, 4, 7, 11, gold[3])
        box(x + 1, 4, 5, 10, gold[5])
        for (let j = 0; j < 3; j++) box(x + 2, 6 + 3 * j, 4 - (j % 2), 1, hide[3])
      }
      line(wine[3], [9, 6, 9, 17], 1)
      break
    case 'quill':
      poly(jade[3], [4, 14, 6, 7, 11, 3, 18, 1, 16, 7, 12, 9, 15, 9, 11, 12], ink)
      poly(jade[4], [6, 12, 7, 7, 12, 4, 16, 3])
      line(gold[4], [2, 17, 14, 5])
      box(8, 17, 10, 1, gold[3])
      break
    case 'bolt':
      poly(gold[2], [9, 1, 17, 1, 12, 7, 18, 7, 5, 19, 8, 12, 2, 12], ink)
      poly(gold[4], [10, 2, 15, 2, 10, 8, 16, 8, 7, 16, 10, 10, 5, 10])
      line(gold[5], [10, 3, 6, 9])
      break
    case 'flame':
      poly(
        wine[3],
        [8, 1, 14, 6, 14, 10, 17, 7, 18, 13, 15, 17, 10, 19, 4, 17, 2, 12, 6, 6, 6, 10, 9, 6],
        ink,
      )
      poly(gold[3], [5, 14, 10, 7, 11, 12, 14, 11, 13, 16, 10, 18, 7, 17])
      poly(gold[5], [7, 16, 10, 12, 12, 16, 10, 18])
      break
    case 'crown':
      poly(gold[2], [1, 5, 6, 8, 10, 2, 14, 8, 18, 5, 16, 16, 4, 16], ink)
      line(gold[4], [2, 6, 6, 10, 10, 4, 14, 10, 17, 6], 1)
      box(4, 14, 12, 2, gold[4])
      diamond(10, 10, 3, wine)
      for (const [x, y] of [
        [2, 5],
        [10, 3],
        [17, 5],
      ])
        diamond(x, y, 2, gold)
      break
    case 'time':
      poly(ice[3], [4, 3, 15, 3, 14, 7, 11, 10, 15, 14, 15, 17, 4, 17, 4, 14, 8, 10, 5, 7], ink)
      poly(gold[4], [6, 6, 13, 6, 9, 10])
      poly(gold[3], [5, 16, 9, 12, 14, 16])
      for (const y of [2, 16]) {
        box(3, y, 14, 3, hide[2])
        box(3, y, 14, 1, gold[4])
      }
      break
    case 'target':
      for (const [i, c] of [ink, wine[3], gold[5], wine[3], gold[5]].entries())
        oval(9, 11, 8 - i * 1.6, 8 - i * 1.6, c)
      line(ink, [9, 11, 17, 3], 1)
      line(gold[4], [9, 11, 17, 3])
      diamond(16, 4, 3, ice)
      break
    case 'tree':
      box(8, 13, 4, 6, hide[3])
      for (let i = 2; i >= 0; i--) {
        const y = i * 4
        poly(jade[2], [10, y, 15 + i * 2, y + 8, 5 - i * 2, y + 8], ink)
        line(jade[4], [10, y + 1, 6 - i * 2, y + 7, 11, y + 6], 1)
      }
      break
    case 'potion':
      plate(10, 12, 7, 7, steel)
      oval(10, 13, 5, 4, wine[3])
      box(7, 2, 7, 5, ice[4])
      box(6, 1, 9, 3, hide[3])
      box(7, 7, 6, 2, gold[3])
      box(6, 10, 3, 2, 'ffffff')
      break
    case 'satchel':
      plate(10, 11, 9, 7, hide)
      box(6, 2, 8, 5, gold[2])
      box(7, 3, 6, 4, ink)
      box(3, 6, 14, 6, hide[4])
      box(4, 7, 12, 4, hide[3])
      diamond(10, 12, 3, gold)
      break
    case 'scroll':
      box(5, 3, 11, 14, gold[4])
      for (const y of [2, 15]) {
        line(hide[3], [4, y, 16, y], 2)
        line(gold[5], [4, y, 16, y])
      }
      for (let j = 0; j < 3; j++) box(7, 6 + j * 2, 6 - j, 1, hide[2])
      diamond(13, 13, 3, wine)
      break
    case 'heart':
      poly(wine[3], [1, 5, 5, 2, 10, 6, 14, 2, 18, 5, 18, 10, 10, 18, 1, 10], ink)
      line(wine[4], [3, 8, 5, 5, 10, 9, 14, 5], 1)
      dot(5, 5, 'ffffff')
  }
}
export async function decorations(dir) {
  const icons = JSON.parse(await readFile(dir + 'icons.json', 'utf8'))
  const atlas = sheet(20 * icons.length, 20)
  for (const [i, key] of icons.entries()) {
    const g = sheet(20, 20)
    icon(g, key)
    for (let j = 0; j < 20; j++) g.data.copy(atlas.data, j * atlas.w * 4 + i * 80, j * 80, (j + 1) * 80)
  }
  await atlas.png().toFile(dir + 'relics.png')
  const c = sheet(32, 32)
  for (const flip of [false, true]) {
    const path = (...points) => points.flatMap(([x, y]) => (flip ? [y, x] : [x, y]))
    c.poly(gold[1], path([0, 0], [30, 0], [26, 4], [18, 4], [12, 10], [7, 11], [1, 6]), ink)
    c.line(gold[4], path([1, 1], [28, 1], [25, 3], [18, 3], [12, 8], [9, 8]))
    c.line(gold[3], path([8, 12], [12, 12], [16, 8], [23, 8], [25, 6]))
    c.line(gold[5], path([3, 2], [12, 2], [15, 1]))
    c.diamond(...path([19, 6]), 2, gold)
  }
  c.diamond(7, 7, 7, gold)
  c.diamond(7, 7, 4, jade)
  c.dot(6, 6, 'ffffff')
  await c.png().toFile(dir + 'filigree.png')
  const cap = sheet(14, 18)
  cap.poly(iron[2], [1, 4, 5, 0, 13, 0, 10, 5, 10, 12, 13, 17, 5, 17, 1, 13], ink)
  cap.line(steel[4], [2, 5, 5, 1, 11, 1])
  cap.line(gold[3], [4, 14, 6, 16, 11, 16])
  cap.diamond(6, 9, 6, gold)
  cap.diamond(6, 9, 3, iron)
  await cap.png().toFile(dir + 'endcap.png')
  const wood = sheet(192, 36),
    random = noise(911)
  const walnut = ['25151a', '331d1b', '40231d', '49281e', '593223', '633823']
  wood.box(0, 0, 192, 36, walnut[2])
  for (let j = 0; j < 185; j++) {
    const x = random() * 192,
      y = random() * 36
    wood.line(walnut[Math.floor(random() * 5) + 1], [
      x,
      y,
      x + random() * 24,
      y,
      x + 28,
      y - 1,
      x + 40,
      y - 1,
    ])
  }
  for (let i = 0; i < 3; i++) {
    wood.box(0, i * 12, 192, 1, walnut[0])
    wood.box(0, i * 12 + 1, 192, 1, walnut[5])
    const x = 47 + i * 56,
      y = 6 + i * 12
    wood.oval(x, y, 10, 2, walnut[1])
    wood.oval(x, y, 8, 1, walnut[4])
    wood.box(x - 4, y, 8, 1, walnut[1])
  }
  await wood.png().toFile(dir + 'walnut.png')
}
