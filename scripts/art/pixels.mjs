// Integer grid brushes. All coordinates address pixel centers. No antialiasing.
import sharp from 'sharp'
export const ink = '0c1023'
export const gold = ['492024', '944424', 'd78023', 'ffbe36', 'ffe378', 'fff9d0']
export const steel = ['1a1d38', '343b60', '66739b', '9aaed1', 'd4e5fc', 'fffdf1']
export const iron = ['111528', '202744', '3f4962', '626e89', '97abc0', 'e3e6f0']
export const hide = ['241326', '452233', '763736', 'ad5d32', 'e29549', 'ffe199']
export const blue = ['0b1846', '142777', '1b42b5', '2967e2', '60aeff', 'bffaff']
export const jade = ['072231', '084035', '09604b', '13986a', '62d88d', 'd1ffab']
export const wine = ['280e2a', '560f34', '91213e', 'd83839', 'ff7544', 'ffe49e']
export const silk = ['201039', '381769', '582098', '853cda', 'c67bff', 'ffe2ff']
export const ice = ['11224b', '173d97', '0072bf', '14cdee', '99fffd', 'ffffff']
const colors = new Map()
const round = Math.round
export function sheet(w, h, ground = h - 1) {
  const data = Buffer.alloc(w * h * 4)
  const words = new Uint32Array(data.buffer, data.byteOffset, w * h)
  function dot(x, y, c) {
    x = round(x)
    y = Math.min(ground, round(y))
    if (x < 0 || x >= w || y < 0 || y >= h) return
    if (!colors.has(c)) {
      if (typeof c !== 'string' || c.length !== 6) throw Error('unknown shade ' + c)
      colors.set(c, Buffer.from(c + 'ff', 'hex').readUInt32LE())
    }
    words[x + y * w] = colors.get(c)
  }
  function box(x, y, width, height, c) {
    for (let j = 0; j < height; j++) for (let i = 0; i < width; i++) dot(x + i, y + j, c)
  }
  function oval(x, y, a, b, c) {
    x = round(x)
    y = round(y)
    for (let j = -Math.floor(b); j <= b; j++) {
      const r = Math.floor((a + 0.26) * Math.sqrt(1 - (j / (b + 0.22)) ** 2))
      for (let i = -r; i <= r; i++) dot(x + i, y + j, c)
    }
  }
  function line(c, points, r = 0) {
    for (let i = 2; i < points.length; i += 2) {
      const x = points[i - 2],
        y = points[i - 1],
        dx = points[i] - x,
        dy = points[i + 1] - y
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))))
      for (let j = 0; j <= n; j++) {
        const u = x + (dx * j) / n,
          v = y + (dy * j) / n
        if (r) oval(u, v, r, r, c)
        else dot(u, v, c)
      }
    }
  }
  function poly(c, points, edge) {
    const a = points.map(round),
      ys = a.filter((_, i) => i % 2)
    a.push(a[0], a[1])
    for (let y = Math.min(...ys); y <= Math.max(...ys); y++) {
      const spans = []
      for (let j = 2; j < a.length; j += 2) {
        const x0 = a[j - 2],
          y0 = a[j - 1],
          x1 = a[j],
          y1 = a[j + 1]
        if (y0 <= y !== y1 <= y) spans.push(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0))
      }
      spans.sort((a, b) => a - b)
      for (let j = 0; j < spans.length; j += 2)
        for (let x = round(spans[j]); x <= round(spans[j + 1]); x++) dot(x, y, c)
    }
    line(edge || c, a)
  }
  // Convex surfaces with cool bounce light and a warm upper-left key.
  function plate(x, y, a, b, p) {
    oval(x, y, a, b, ink)
    oval(x, y, a - 1, b - 1, p[1])
    oval(x, y - 1, a - 1, b - 2, p[2])
    oval(x - 0.65, y - b * 0.28, Math.max(0, a - 2), Math.max(0, b * 0.61), p[3])
    line(p[4], [x - a * 0.64, y - b * 0.24, x - a * 0.3, y - b * 0.64, x + a * 0.26, y - b * 0.64])
    dot(x - a * 0.32, y - b * 0.65, p[5])
    dot(x + a * 0.54, y + b * 0.47, p[3])
  }
  function diamond(x, y, r, p) {
    poly(p[2], [x, y - r, x + r, y, x, y + r, x - r, y], ink)
    poly(p[4], [x - r + 1, y, x, y - r + 1, x, y])
    poly(p[3], [x, y, x + r - 1, y, x, y + r - 1])
    dot(x, y - 1, p[5])
  }
  function outline(color = ink) {
    const copy = words.slice()
    for (let i = w; i < words.length - w; i++)
      if (!copy[i] && (copy[i + 1] || copy[i - 1] || copy[i - w] || copy[i + w]))
        dot(i % w, Math.floor(i / w), color)
  }
  const png = () => sharp(data, { raw: { width: w, height: h, channels: 4 } }).png()
  return { w, h, data, dot, box, line, oval, poly, plate, diamond, outline, png }
}
export const radians = (angle) => (angle * Math.PI) / 180
export function axes(x, y, angle) {
  const c = Math.cos(radians(angle)),
    s = Math.sin(radians(angle))
  return (u, v = 0) => [x + c * u - s * v, y + s * u + c * v]
}
export const mix = (x, y, u) => x + (y - x) * u
export function noise(seed) {
  return () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296
}
