import sharp from 'sharp'

// Each row gives the vertical bounds and three horizontal cuts in the source sheet.
// The anchor locates the weight between the feet, independent of weapon reach.
const cuts = {
  slime: [
    [0, 500, 0, 512, 1024, 1536],
    [500, 1024, 0, 530, 1000, 1536],
  ],
  goblin: [
    [0, 500, 0, 520, 925, 1536],
    [500, 1024, 0, 510, 960, 1536],
    [0, 390, 0, 377, 826, 1254],
  ],
  elite: [
    [0, 500, 0, 520, 944, 1536],
    [500, 1024, 0, 530, 960, 1536],
    [390, 795, 0, 400, 822, 1254],
  ],
  troll: [
    [0, 520, 0, 542, 950, 1536],
    [520, 1024, 0, 509, 956, 1536],
    [795, 1254, 0, 350, 830, 1254],
  ],
}
// Height in pixels, and anchor as percentage of visible width.
const poses = {
  slime: [
    [null, 50],
    [55, 50],
    [74, 51],
    [71, 46],
    [79, 44],
    [36, 50],
  ],
  goblin: [
    [null, 66],
    [151, 49],
    [104, 69],
    [136, 51],
    [102, 58],
    [57, 48],
    [153, 58],
    [117, 64],
    [104, 69],
  ],
  elite: [
    [null, 61],
    [168, 48],
    [130, 67],
    [152, 48],
    [117, 55],
    [70, 48],
    [156, 56],
    [138, 64],
    [119, 64],
  ],
  troll: [
    [null, 61],
    [203, 49],
    [168, 69],
    [171, 56],
    [157, 54],
    [116, 51],
    [177, 61],
    [162, 67],
    [161, 61],
  ],
}

// Keep the outline opaque and the highlights inside the silhouette. Connected
// components separate interlocking cuts in the transition sheet.
async function drawing(source, row, column, height, anchor, debris) {
  const [top, bottom, ...edges] = row
  const extra = row[5] === 1254
  const left = Math.max(0, edges[column] - (extra ? 52 : 0)),
    width = Math.min(row[5], edges[column + 1] + (extra ? 52 : 0)) - left
  const raw = { width, height: bottom - top, channels: 4 }
  const data = await source
    .clone()
    .extract({ left, top, width, height: raw.height })
    .ensureAlpha()
    .raw()
    .toBuffer()
  const mask = new Uint8Array(width * raw.height)
  for (let i = 0; i < mask.length; i++) {
    const j = i * 4
    if (Math.min(data[j], data[j + 1], data[j + 2]) < 216) mask[i] = 1
    data[j + 3] = 0
  }
  let x0 = width,
    x1 = 0,
    y0 = raw.height,
    y1 = 0
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i]) continue
    const region = [i]
    mask[i] = 0
    for (let j = 0; j < region.length; j++) {
      const p = region[j]
      for (const d of [-width - 1, -width, -width + 1, -1, 1, width - 1, width, width + 1]) {
        const k = p + d
        if (mask[k] && Math.abs((k % width) - (p % width)) <= 1) {
          mask[k] = 0
          region.push(k)
        }
      }
    }
    if (region.length < (debris ? 28 : extra ? 14000 : 1800)) continue
    for (const p of region) {
      const x = p % width,
        y = Math.floor(p / width)
      x0 = Math.min(x0, x)
      x1 = Math.max(x1, x)
      y0 = Math.min(y0, y)
      y1 = Math.max(y1, y)
      data[p * 4 + 3] = 255
    }
  }
  const resized = await sharp(data, { raw })
    .extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 })
    .resize({ height })
    .modulate({ saturation: 1.12 })
    .raw()
    .toBuffer({ resolveWithObject: true })
  const w = resized.info.width
  const pixels = Buffer.alloc(w * height * 4)
  for (let p = 0; p < w * height; p++) {
    const j = 4 * p,
      src = resized.data
    if (src[j + 3] < 108) continue
    // A cool ink edge matches the party and separates similar greens in the forest.
    const edge = src[j + 3] < 192
    pixels[j] = edge ? 26 : src[j]
    pixels[j + 1] = edge ? 22 : src[j + 1]
    pixels[j + 2] = edge ? 39 : Math.min(255, src[j + 2] + Math.max(0, 12 - src[j + 2] * 0.12))
    pixels[j + 3] = 255
  }
  return { pixels, w, height, root: Math.round((w * anchor) / 100) }
}

// Pose, weight shift, shoulder drop. Hold the anticipation and settle after contact.
const attacks = {
  prepare: [
    [0, 0, 0],
    [0, 2, 4],
    [6, 2, 3],
    [6, 1, 0],
    [1, 1, 2],
    [1, 2, 0],
  ],
  strike: [
    [1, 2, 0],
    [1, 4, 2],
    [6, -1, -3],
    [7, -3, -2],
    [2, -5, 0],
    [2, -6, 3],
    [2, -3, 1],
    [8, -1, 3],
    [8, 0, 0],
    [0, 0, 3],
  ],
  hit: [
    [0, 3, 2],
    [3, 5, 0],
    [3, 7, -3],
    [3, 4, 3],
    [0, 1, 6],
    [0, 0, 2],
  ],
  death: [
    [0, 0, 3],
    [3, 3, 1],
    [3, 5, -3],
    [3, 6, 2],
    [8, 2, 4],
    [4, 1, 0],
    [4, 0, 4],
    [4, -1, 8],
    [5, 0, 0],
    [5, -2, 3],
    [5, -3, 1],
    [5, -3, 2],
  ],
}
const ooze = {
  prepare: [
    [0, 0, 1],
    [0, 2, 6],
    [0, 3, 15],
    [1, 2, -6],
    [1, 2, 1],
    [1, 3, 6],
  ],
  strike: [
    [1, 3, 6],
    [1, 4, 8],
    [2, 1, 3],
    [2, -2, -2],
    [3, -5, 0],
    [3, -3, 3],
    [2, 0, 6],
    [1, -1, 3],
    [1, 0, -5],
    [0, 0, 9],
  ],
  hit: [
    [4, 3, 4],
    [4, 8, 1],
    [4, 6, -4],
    [1, 5, -2],
    [0, 3, 12],
    [0, 1, 3],
  ],
  death: [
    [4, 3, 0],
    [4, 5, -3],
    [4, 4, 5],
    [1, 3, -8],
    [1, 1, 1],
    [1, 0, 6],
    [5, 0, -6],
    [5, 0, 0],
    [5, 0, 4],
    [5, 0, 7],
    [5, 0, 9],
    [5, 0, 10],
  ],
}

export async function prepareEnemy(id, standing) {
  const main = sharp('art/' + id + '.png'),
    extra = sharp('art/monster-motion.png')
  const slime = id === 'slime'
  const keys = await Promise.all(
    poses[id].map(([h, anchor], i) =>
      drawing(
        i < 6 ? main : extra,
        cuts[id][Math.floor(i / 3)],
        i % 3,
        h ?? standing,
        anchor,
        slime || (id === 'troll' && i === 2),
      ),
    ),
  )
  return (g, name, action, i, n, c, f) => {
    const phase = (i * 2 * Math.PI) / n
    const wave = Math.sin(phase)
    const rest = action === 'idle'
    const [key, sway, drop] = rest
      ? [0, 1.7 * wave, (1 - Math.cos(phase)) * (slime ? 2.5 : 1.45)]
      : (slime ? ooze : attacks)[action][i]
    const { pixels, w, height, root } = keys[key]
    const head = height - 1 - Math.round(drop)
    for (let y = 0; y <= head; y++) {
      const u = y / head
      // Flex at the hips and keep feet, fallen weapons and the puddle rim planted.
      const weight = Math.min(1, Math.max(0, (u - 0.1) * 2.2))
      const sy = height - 1 - y - Math.round(drop * weight)
      const lag = Math.sin(phase + u * 5)
      const shift = sway * weight + (slime ? lag * u * 3 : 0)
      for (let x = 0; x < w; x++) {
        // Let loose fabric trail the shoulder without splitting the edge pixels.
        const tail =
          (id === 'goblin' || id === 'elite') && key < 3
            ? Math.max(0, (x / w - 0.74) * 13) * Math.min(1, Math.max(0, (u - 0.42) * 6))
            : 0
        const row = sy + Math.round(tail * lag)
        if (row < 0 || row >= height) continue
        const k = (row * w + x) * 4
        if (!pixels[k + 3]) continue
        const red = pixels[k],
          green = pixels[k + 1],
          blue = pixels[k + 2]
        const dx = c + x - root + Math.round(shift)
        const dy = f - y
        if (dx <= 0 || dx >= g.w - 1 || dy <= 0 || dy > f)
          throw Error([id, action, i, x, y, 'out of frame'].join(' '))
        const dest = (dy * g.w + dx) * 4
        g.data.writeUInt32LE(pixels.readUInt32LE(k), dest)
        if (!slime && red > 176 && green > 63 && green < 171 && blue < 42 && action !== 'death') {
          g.data[dest] = 255
          g.data[dest + 1] = Math.min(225, green + 56)
        }
        if (slime && green > red && green > 82 && green > blue * 1.6) {
          g.data[dest + 1] = Math.min(255, Math.round(green * 1.2))
          g.data[dest] = Math.min(255, Math.round(red * 1.11))
        }
        if (slime && red > green && green > 85 && red > 150 && blue < 100 && action !== 'death') {
          g.data[dest] = Math.min(255, red + 30)
          g.data[dest + 1] = Math.min(255, green + 18 + Math.round(wave * 22))
        }
      }
    }
    if (slime) g.outline('111928')
  }
}
