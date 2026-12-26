import sharp from 'sharp'
import { sheet, noise } from './pixels.mjs'

export async function scenery(dir) {
  const random = noise(2718)
  const encode = async (name, image) =>
    image.webp({ quality: 97, alphaQuality: 100 }).toFile(dir + name + '.webp')
  // Only the new plume is needed from the color variant. Keep the title
  // lettering area, landscape and figure from the original painting.
  const plume = { left: 1260, top: 419, width: 94, height: 51 }
  const input = await sharp('art/title-blue.png').extract(plume).png().toBuffer()
  await encode('title', sharp('art/title.png').composite([{ input, left: plume.left, top: plume.top }]))
  await encode('valley', sharp('art/valley.png').resize(1280))
  // Remove the pale spill left in the negative space between the branches.
  const grove = await sharp('art/grove.png')
    .resize(1152)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  for (let i = 0; i < grove.data.length; i += 4) {
    const [r, g, b, a] = grove.data.subarray(i, i + 4)
    const u = ((i / 4) % 1152) / 1152,
      v = Math.floor(i / 4 / 1152) / 384
    const lamp = [
      [0.188, 0.302],
      [0.136, 0.404],
      [0.842, 0.33],
      [0.901, 0.282],
      [0.87, 0.511],
    ].some(([x, y]) => Math.abs(u - x) < 0.004 && Math.abs(v - y) < 0.015)
    const neutral = Math.max(r, g, b) - Math.min(r, g, b) < 75
    if (a < 120 || (!lamp && neutral && r > 115 && (v < 0.76 || (u > 0.225 && u < 0.775))))
      grove.data[i + 3] = 0
  }
  await encode('grove', sharp(grove.data, { raw: grove.info }))
  const path = await sharp('art/forest.png')
    .extract({ left: 0, top: 524, width: 2172, height: 200 })
    .resize(1086)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  for (let x = 0; x < 1086; x++) {
    const top = 6 + random() * 6
    for (let y = 0; y < 13; y++) {
      const pos = (1086 * y + x) * 4
      if (y < top || path.data[pos + 2] > path.data[pos + 1] * 0.65) path.data[pos + 3] = 0
    }
  }
  await encode('path', sharp(path.data, { raw: path.info }))
  // Broken bands of pine and fir. Clear a wide valley around the falls.
  const ridge = sheet(880, 132)
  const palettes = [
    ['428f8c', '55aaa1', '70c2ac'],
    ['195d68', '24817e', '43a390'],
    ['0e4358', '146467', '2d896e'],
  ]
  for (const [row, p] of palettes.entries()) {
    for (let x = -6; x < 900; x += 6 + random() * 20) {
      const depth = Math.abs(x - 440) / 440
      const h = Math.round(
        (18 + depth * 105 + Math.sin(x * 0.042) * 14 + random() * 27) * (1 - row * 0.17),
      )
      const y = 132 - h
      ridge.line(p[0], [x, y, x, 132], 1)
      for (let j = 3; j < h; j += 2) {
        const w = (1 + j * 0.215) * (random() * 0.81 + 0.43)
        for (const d of [-1, 1]) {
          const X = x + w * d,
            Y = y + j + w * 0.54
          ridge.poly(p[0], [x, y + j - 2, X, Y - 1, X + 2 * d, Y + 1, x, y + j + 5])
          ridge.line(p[1], [x, y + j - 2, X, Y - 1], 1)
          if (x < 440 === (d === 1) && random() > 0.41) ridge.line(p[2], [X, Y - 2, X - 3 * d, Y - 3])
          if (random() < 0.43) ridge.line(p[0], [x, Y - 2, X - d, Y - 2])
          if (w > 5) ridge.line(p[1], [X, Y, X + 3 * d, Y + random() * 4])
        }
      }
    }
  }
  await ridge.png().toFile(dir + 'ridge.png')
  const verge = sheet(884, 52)
  for (let j = 0; j < 108; j++) {
    const x = random() * 885,
      y = 52 + random() * 12
    const h = 8 + 24 * Math.pow(Math.abs(x - 442) / 442, 3) + random() * 9
    const p =
      j % 3 === 0 ? ['0b2030', '123b40', '205f54', '459160'] : ['061826', '0a2b38', '124249', '206356']
    for (let i = -3; i <= 3; i++) {
      const dx = i * h * 0.24,
        dy = -h * (1 - 0.16 * Math.abs(i))
      verge.poly(p[0], [
        x - 3,
        y,
        x + dx * 0.42 - 4,
        y + dy * 0.78,
        x + dx,
        y + dy,
        x + dx * 0.56 + 4,
        y + dy * 0.64,
        x + 3,
        y,
      ])
      verge.poly(p[1], [
        x,
        y,
        x + dx * 0.42 - 3,
        y + dy * 0.74,
        x + dx,
        y + dy,
        x + dx * 0.56 + 3,
        y + dy * 0.6,
      ])
      verge.line(p[2], [x, y, x + dx * 0.5, y + dy * 0.64, x + dx, y + dy])
      verge.line(p[3], [x + dx, y + dy, x + dx * 0.74 - 2, y + dy * 0.88])
    }
  }
  await verge.png().toFile(dir + 'verge.png')
}
