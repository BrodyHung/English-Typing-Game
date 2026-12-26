import { sylvan, sylvanClips } from './sylvan.mjs'
import { slayer, slayerClips } from './slayer.mjs'
import sharp from 'sharp'
import { models, sequence } from './poses.mjs'
import { radians } from './pixels.mjs'
import { stride } from './boots.mjs'
import { knight, knightClips, visors } from './knight.mjs'

// Areas of the original transparent sheets, in the same design space as poses.mjs.
const cuts = {
  archer: [
    [35, 1, 255, 282],
    [300, 0, 580, 282],
    [601, 0, 884, 282],
    [10, 320, 290, 590],
    [297, 364, 581, 590],
    [608, 283, 885, 590],
  ],
  mage: [
    [42, 0, 240, 277],
    [296, 0, 578, 277],
    [595, 15, 900, 277],
    [20, 316, 258, 580],
    [290, 357, 590, 580],
    [600, 278, 873, 580],
  ],
  dwarf: [
    [20, 33, 270, 285],
    [296, 0, 544, 285],
    [572, 72, 900, 285],
    [13, 347, 263, 594],
    [285, 397, 571, 594],
    [592, 290, 863, 594],
  ],
}
const names = ['rest', 'wind', 'reach', 'guard', 'down', 'raise']
const round = Math.round
function inside(mark, x, y) {
  if (!mark) return false
  const p = mark.border
  let odd = false
  for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
    if (
      p[i + 1] > y !== p[j + 1] > y &&
      x < p[i] + ((p[j] - p[i]) * (y - p[i + 1])) / (p[j + 1] - p[i + 1])
    )
      odd = !odd
  }
  return odd
}

// Keep solid pixels and fine edges attached to the silhouette. Omit stray glow
// from the source so the spell effect can be animated on its own layer.
function silhouette(raw, w, h, minArea) {
  const seen = new Uint8Array(w * h)
  const out = new Uint32Array(w * h)
  for (let i = 0; i < seen.length; i++) {
    if (seen[i] || raw[4 * i + 3] < 110) continue
    const region = [i]
    seen[i] = 1
    for (let j = 0; j < region.length; j++)
      for (const d of [-w - 1, -w, -w + 1, -1, 1, w - 1, w, w + 1]) {
        const k = region[j] + d
        if (!seen[k] && raw[k * 4 + 3] >= 110) {
          seen[k] = 1
          region.push(k)
        }
      }
    if (region.length >= minArea) for (const k of region) out[k] = raw.readUInt32LE(k * 4) | 0xff000000
  }
  return out
}
function layer(w, h) {
  return { w, h, data: new Uint32Array(w * h), minX: w, maxX: 0, minY: h, maxY: 0 }
}
function add(part, x, y, pixel) {
  part.minX = Math.min(x, part.minX)
  part.maxX = Math.max(x, part.maxX)
  part.minY = Math.min(y, part.minY)
  part.maxY = Math.max(y, part.maxY)
  part.data[y * part.w + x] = pixel
}
async function prepare(image, box, m, name) {
  const meta = m[name]
  const s = meta.scale ?? m.scale
  const designWidth = meta.sheet ? (await image.metadata()).width : 900
  const [left, top, right, bottom] = box.map((n) => round(n * s))
  const w = right - left,
    h = bottom - top
  const raw = await image
    .clone()
    .resize(round(designWidth * s))
    .extract({ left, top, width: w, height: h })
    .ensureAlpha()
    .raw()
    .toBuffer()
  const rgba = silhouette(raw, w, h, meta.sheet ? 500 : 5)
  if (m === knight) {
    const [eyeX, eyeY] = visors[name]
    const pos = (Math.floor(eyeY * s) - top) * w + Math.floor(eyeX * s) - left
    // Little-endian RGBA, matching the integer brushes.
    rgba[pos] = 0xfffff8b4
    rgba[pos - 1] = 0xffffcb19
    rgba[pos + w] = 0xffffaf08
  }
  const local = (p) => p && [round(p.x * s) - left, round(p.y * s) - top]
  const parts = Object.fromEntries(
    ['body', 'lower', 'grip', 'cloth', 'legs', 'cape'].map((id) => [id, layer(w, h)]),
  )
  let ground = 0
  const hip = local(meta)
  for (let i = 0; i < rgba.length; i++) {
    if (!rgba[i]) continue
    const x = i % w,
      y = Math.floor(i / w),
      u = (x + left) / s,
      v = (y + top) / s
    // Omit the redundant shoulder quiver, leaving the belt quiver.
    if (inside(meta.omit, u, v)) continue
    // Remove the broken string in the master before rigging its moving replacement.
    if (
      m === sylvan &&
      name === 'reach' &&
      u > 1336 &&
      u < 1376 &&
      ((v > 207 && v < 318) || (v > 68 && v < 173))
    )
      continue
    let part = y >= hip[1] ? 'lower' : 'body'
    if (inside(meta.grip, u, v)) part = 'grip'
    else if (inside(meta.cloth, u, v)) part = 'cloth'
    else if (inside(meta.cape, u, v)) part = 'cape'
    else if (name === 'rest') {
      if (inside(m.near, u, v) || inside(m.far, u, v)) part = 'legs'
    }
    ground = Math.max(ground, y)
    add(parts[part], x, y, rgba[i])
  }
  // Underpaint the blue cloth at the moving seams. Only extend the lining
  // inside the original silhouette, never past the contour or over a foot.
  if (meta.sheet && meta.grip) {
    for (const part of [parts.grip, parts.cape, parts.cloth]) {
      for (let y = part.minY; y <= part.maxY; y++) {
        for (let x = part.minX; x <= part.maxX; x++) {
          const i = y * w + x
          if (!part.data[i]) continue
          const backing = y >= hip[1] ? parts.lower : parts.body
          for (const d of [-1, 1, w, -w]) {
            if (!rgba[i + d] || part.data[i + d]) continue
            for (let n = 0; n < 4; n++) {
              const j = i - n * d
              if (!part.data[j]) break
              add(backing, j % w, Math.floor(j / w), rgba[j])
            }
          }
        }
      }
    }
  }
  // Extend the belt beneath the cuirass. A bent torso reveals shadow, never sky.
  const belt = hip[1]
  for (let x = 0; x < w; x++) {
    if (!parts.lower.data[belt * w + x]) continue
    for (let y = belt - 1; y >= Math.max(0, belt - 12); y--) {
      const p = parts.body.data[y * w + x]
      if (!p) break
      add(parts.lower, x, y, p)
    }
  }
  return {
    parts,
    ground,
    hip,
    string: meta.string?.map(([x, y]) => local({ x, y })),
    grip: local(meta.grip),
    cloth: local(meta.cloth),
    cape: local(meta.cape),
    planted: meta.planted,
  }
}

// Integer resampling of individual rigid segments, around the specified joint.
function pivot([x, y], tx, ty, angle = 0) {
  const a = radians(angle),
    c = Math.cos(a),
    s = Math.sin(a)
  const map = ([u, v]) => [tx + c * (u - x) - s * (v - y), ty + s * (u - x) + c * (v - y)]
  const inverse = (u, v) => [
    round(x + c * (u - tx) + s * (v - ty)),
    round(y - s * (u - tx) + c * (v - ty)),
  ]
  return { map, inverse }
}
function stamp(g, part, transform) {
  const { w, h, data, minX, maxX, minY, maxY } = part
  if (maxX < minX) return
  const corners = [
    [minX, minY],
    [maxX, minY],
    [minX, maxY],
    [maxX, maxY],
  ].map(transform.map)
  const xx = corners.map((p) => p[0]),
    yy = corners.map((p) => p[1])
  const l = Math.floor(Math.min(...xx)),
    r = Math.ceil(Math.max(...xx))
  const t = Math.floor(Math.min(...yy)),
    b = Math.ceil(Math.max(...yy))
  const dest = new Uint32Array(g.data.buffer, g.data.byteOffset, g.w * g.h)
  for (let y = t; y <= b; y++)
    for (let x = l; x <= r; x++) {
      const [u, v] = transform.inverse(x, y)
      if (u < 0 || v < 0 || u >= w || v >= h) continue
      const p = data[v * w + u]
      if (!p) continue
      if (x < 0 || x >= g.w || y < 0 || y >= g.h) throw Error('unframed artwork ' + [x, y])
      dest[y * g.w + x] = p
    }
}

// Close single-pixel openings in a moving seam without thickening the outside edge.
function seams(g) {
  const a = new Uint32Array(g.data.buffer, g.data.byteOffset, g.w * g.h)
  for (let i = g.w; i < a.length - g.w; i++) {
    if (a[i]) continue
    if ((a[i - 1] && a[i + 1]) || (a[i - g.w] && a[i + g.w])) a[i] = 0xff221427
  }
}
function removeSpecks(g) {
  // Pixel-sized triangular remnants can escape at the edge of a moving mask.
  const a = new Uint32Array(g.data.buffer, g.data.byteOffset, g.w * g.h)
  const seen = new Uint8Array(a.length)
  for (let i = 0; i < a.length; i++) {
    if (!a[i] || seen[i]) continue
    seen[i] = 1
    const queue = [i]
    for (let j = 0; j < queue.length; j++) {
      for (const d of [-g.w - 1, -g.w, 1 - g.w, -1, 1, g.w - 1, g.w, g.w + 1]) {
        const k = queue[j] + d
        if (!seen[k] && a[k]) {
          seen[k] = 1
          queue.push(k)
        }
      }
    }
    if (queue.length < 16) for (const p of queue) a[p] = 0
  }
}
function draw(g, src, id, model, pose, action, i, c, f) {
  const { parts, hip, ground, grip, cloth } = src
  const walking = action === 'walk'
  const grounded = pose.art === 'down'
  const root = pivot(hip, c, f - ground + hip[1])
  if (!grip) {
    if (src.string) g.line('433135', src.string.flatMap(root.map))
    stamp(g, parts.lower, root)
    stamp(g, parts.body, root)
    return
  }
  const waist = f - ground + hip[1] + pose.y
  const body = pivot(hip, c + pose.x, waist, pose.lean)
  const [gx, gy] = body.map(grip)
  const planted = src.planted || (pose.art === 'rest' && (id === 'mage' || id === 'dwarf'))
  const gripTurn =
    pose.wrist * (id === 'dwarf' ? 0.35 : id === 'archer' || id === 'sylvan' ? 0.45 : 1) + pose.lean
  let tool =
    planted && !walking
      ? pivot(grip, src.planted ? root.map(grip)[0] : gx, root.map(grip)[1], pose.wrist * 0.4)
      : pivot(grip, gx, gy - (walking && planted ? 7 : 0), grounded ? 0 : gripTurn)
  // Floor contact constrains the wrist on low guards and hammer strikes.
  let low = f + 1
  const head = parts.grip
  for (let y = head.minY; y <= head.maxY; y++) {
    for (let x = head.minX; x <= head.maxX; x++)
      if (head.data[y * head.w + x]) low = Math.max(low, round(tool.map([x, y])[1]))
  }
  if (low > f + 1) tool = pivot(grip, gx, gy - (low - f - 1), grounded ? 0 : gripTurn)
  if (src.string)
    g.line(
      '433135',
      src.string.flatMap((point, j) =>
        src.string.length === 3 && j === 1 ? body.map(point) : tool.map(point),
      ),
    )
  if (src.cape) stamp(g, parts.cape, pivot(src.cape, ...root.map(src.cape), pose.cloth * 0.57))
  if (walking) {
    // Draw lining behind the moving legs, then layer the robe above them.
    if (id === 'archer')
      g.poly(
        '142427',
        [
          c - 31,
          f - 58,
          c + 8,
          f - 63,
          c + 7,
          f - 27,
          c - 2,
          f - 20,
          c - 4,
          f - 16,
          c - 6,
          f - 21,
          c - 28,
          f - 19,
        ],
        '13121e',
      )
    if (id === 'mage') g.poly('231236', [c - 22, f - 19, c + 16, f - 22, c + 13, f - 5, c - 23, f - 3])
    stride(g, id, (i + 4) % 8, model.stride, c, f, pose, false)
    stride(g, id, i, model.stride, c, f, pose, true)
  } else stamp(g, parts.legs, root)
  stamp(g, parts.lower, root)
  stamp(g, parts.body, body)
  if (cloth) stamp(g, parts.cloth, pivot(cloth, ...body.map(cloth), pose.lean + pose.cloth))
  if (id === 'dwarf' && pose.art === 'wind') {
    for (const dir of [-1, 1]) {
      const wrist = [grip[0] + dir * 26, grip[1] + (dir === 1 ? 10 : -9)]
      g.line('20142c', [...body.map(wrist), ...tool.map(wrist)], 7)
      g.line('624248', [...body.map(wrist), ...tool.map(wrist)], 5)
    }
  }
  stamp(g, parts.grip, tool)
  seams(g)
  removeSpecks(g)
}
export async function prepareHero(id) {
  const rigs = {
    sylvan: [sylvan, sylvanClips],
    slayer: [slayer, slayerClips],
    knight: [knight, knightClips],
  }
  const [model, clips] = rigs[id] ?? [models[id], sequence(id)]
  const sources = {}
  if (rigs[id]) {
    const images = new Map()
    for (const [name, meta] of Object.entries(model)) {
      if (!images.has(meta.sheet)) images.set(meta.sheet, sharp('art/' + meta.sheet + '.png'))
      sources[name] = await prepare(images.get(meta.sheet), meta.box, model, name)
    }
  } else {
    const image = sharp('art/' + id + '.png')
    for (const [i, name] of names.entries())
      sources[name] = await prepare(image, cuts[id][i], model, name)
  }
  return (g, name, action, i, n, c, f) => {
    if (clips[action].length !== n) throw Error('Unexpected clip length ' + action)
    const pose = clips[action][i]
    try {
      draw(g, sources[pose.art], id, model, pose, action, i, c, f)
    } catch (error) {
      throw Error([name, action, i, error.message].join(' '))
    }
  }
}
