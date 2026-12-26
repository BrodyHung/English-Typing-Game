import type Phaser from 'phaser'
import { appearances, type HeroArt } from '../data/heroes'
import sylvan from '../assets/sylvan-special.png'
import slayer from '../assets/slayer-special.png'
import knight from '../assets/knight-special.png'
import archer from '../assets/archer-special.png'
import mage from '../assets/mage-special.png'
import dwarf from '../assets/dwarf-special.png'
import atlas from '../assets/special.json'

export const cutInMs = 1040
export const specialMs = 1420
const sheets = { sylvan, slayer, knight, archer, mage, dwarf }
const themes = {
  sylvan: { ink: 0x0b2022, light: 0x689338, ends: [0.12, 0.23, 0.39, 0.56, 0.805, 1] },
  slayer: { ink: 0x180f1c, light: 0xa21e25, ends: [0.12, 0.25, 0.4, 0.67, 0.81, 1] },
  knight: { ink: 0x0b153e, light: 0x437cca, ends: [0.13, 0.26, 0.4, 0.67, 0.8, 1] },
  archer: { ink: 0x062322, light: 0x19a276, ends: [0.13, 0.25, 0.39, 0.58, 0.81, 1] },
  mage: { ink: 0x1b0d39, light: 0x9240d9, ends: [0.14, 0.26, 0.37, 0.57, 0.8, 1] },
  dwarf: { ink: 0x280e1a, light: 0xd34a1e, ends: [0.14, 0.24, 0.4, 0.58, 0.79, 1] },
}
// Camera framing follows the eye line until the weapon drives the final pose.
const gazeOffsets = {
  sylvan: [0, -0.04, -0.04, -0.04, -0.04, -0.05],
  slayer: [0, -0.04, -0.06, -0.06, -0.035, -0.025],
  knight: [0, -0.047, -0.068, -0.068, -0.037, -0.068],
  archer: [0, -0.04, -0.04, -0.044, -0.044, -0.044],
  mage: [0, -0.04, -0.04, -0.044, -0.044, -0.044],
  dwarf: [0, -0.045, -0.04, 0.042, 0.05, -0.19],
}
type Brush = Phaser.GameObjects.Graphics
const gold = 0xffd688
const clamp = (x: number) => Math.max(0, Math.min(1, x))
export function loadSpecial(scene: Phaser.Scene, id: HeroArt) {
  scene.load.spritesheet('special-' + id, sheets[id], {
    frameWidth: atlas.width,
    frameHeight: atlas.height,
  })
}

function star(g: Brush, x: number, y: number, r: number, color: number) {
  for (const d of [-1, 1]) {
    g.fillStyle(color)
      .fillTriangle(x - r * 0.18, y, x + r * 0.18, y, x, y + d * r)
      .fillTriangle(x, y - r * 0.15, x, y + r * 0.15, x + d * r * 0.76, y)
  }
  g.fillStyle(0xfffcef).fillRect(x - r * 0.1, y - r * 0.1, r * 0.2, r * 0.2)
}

// All particles are functions of the playhead, so pausing and scrubbing are exact.
function sky(g: Brush, id: HeroArt, w: number, top: number, bottom: number, p: number, boost: boolean) {
  const { light, ink } = themes[id],
    color = appearances[id].color
  const h = bottom - top,
    mid = (top + bottom) / 2
  g.fillStyle(ink).fillRect(0, top, w, h)
  for (let j = 0; j < 18; j++) {
    const r = h * (0.5 - j * 0.026)
    g.fillStyle(light, 0.052).fillRect(0, mid - r, w, r * 2)
  }
  for (let j = 0; j < 52; j++) {
    const row = (j * 0.61803) % 1
    const x = ((j * 0.331 + p * (0.21 + (j % 4) * 0.28)) % 1) * (w + h) - h
    const y = top + h * (0.06 + 0.88 * row)
    const len = h * (0.14 + (j % 6) * 0.17)
    g.fillStyle(j % 3 ? color : 0xffffff, j % 4 ? 0.15 : 0.31).fillTriangle(
      x,
      y,
      x + len,
      y - 2,
      x,
      y + ((j % 3) + 1),
    )
  }
  // Separate the lettering from the moving background and echo the hero's emblem.
  for (let j = 0; j < 32; j++) {
    const x = w * (0.395 + j * 0.0065)
    g.fillStyle(0x040819, 0.038).fillRect(x, top, w - x, h)
  }
  const cx = w * 0.306
  for (const r of [0.46, 0.435, 0.35]) {
    g.lineStyle(1.5, boost ? gold : color, 0.5).strokeCircle(cx, mid, h * r)
  }
  const n = id === 'mage' ? 12 : 8
  for (let j = 0; j < n; j++) {
    const a = p * 1.4 + (j * 2 * Math.PI) / n
    const dx = Math.cos(a) * h * 0.435,
      dy = Math.sin(a) * h * 0.435
    g.lineStyle(1, gold, 0.52).lineBetween(cx + dx, mid + dy, cx - dy, mid + dx)
    star(g, cx + dx, mid + dy, h * 0.024, gold)
  }
  for (let j = 0; j < (boost ? 42 : 25); j++) {
    const u = (j * 0.371 + p * (0.32 + (j % 3) * 0.2)) % 1
    const x = w * ((j * 0.611 + p * 0.16) % 1),
      y = bottom - h * (0.07 + 0.86 * u)
    const r = h * (0.008 + 0.005 * (j % 4))
    if (x > w * 0.55 && x < w * 0.87 && Math.abs(y - mid) < h * 0.34) continue
    if (id === 'archer' || id === 'sylvan') {
      g.fillStyle(
        id === 'sylvan' ? (j % 2 ? gold : color) : j % 2 ? 0xb7fe82 : 0x29d99e,
        0.92,
      ).fillTriangle(x - r, y, x + r * 1.6, y - r, x, y + r * 0.5)
    } else if (id === 'dwarf') {
      g.fillStyle(j % 2 ? 0xff7044 : gold, 0.92).fillTriangle(
        x - r * 0.55,
        y + r,
        x + r * 0.3,
        y + r,
        x + r,
        y - r * 2,
      )
    } else star(g, x, y, r * (1 + Math.sin(u * Math.PI)), j % 2 ? color : gold)
  }
}

export function createSpecial(scene: Phaser.Scene, id: HeroArt) {
  const { color, skill } = appearances[id]
  const bg = scene.add.graphics()
  const figure = scene.add.image(0, 0, 'special-' + id).setOrigin(0)
  const fx = scene.add.graphics()
  const style = {
    fontFamily: '"Noto Serif TC", "Microsoft JhengHei", serif',
    fontStyle: 'bold',
    color: '#fff0c5',
    stroke: '#0a0718',
    strokeThickness: 4,
    padding: { y: 8 },
  }
  const title = scene.add.text(0, 0, skill, style).setOrigin(0.5)
  const tag = scene.add
    .text(0, 0, '', { ...style, color: '#' + color.toString(16).padStart(6, '0') })
    .setOrigin(0.5)
  const layer = scene.add.container(0, 0, [bg, figure, fx, title, tag]).setDepth(10).setVisible(false)
  let lastSize = 0
  return (w: number, h: number, p: number, boosted: boolean) => {
    layer.setVisible(p < 1)
    if (!layer.visible) return
    const alpha = Math.min(1, p * 10, (1 - p) * 10)
    layer.setAlpha(alpha)
    const s = Math.min(h, w / 3.4)
    const y = h * 0.627,
      top = Math.floor(y - s * 0.314),
      bottom = Math.ceil(y + s * 0.314)
    bg.clear().fillStyle(0x04091c, 0.65).fillRect(0, 0, w, h)
    sky(bg, id, w, top, bottom, p, boosted)
    const enter = Math.pow(1 - clamp(p / 0.27), 3)
    const release = clamp((p - 0.8) / 0.2)
    const key = themes[id].ends.findIndex((end) => p < end)
    const [eye, fxX, fxY] = atlas.sources[id][key]
    const x = w * 0.304 + s * (-0.43 * enter + 0.04 * p + 0.17 * release)
    const zoom = id === 'dwarf' ? (key === 5 ? 0.00303 : 0.00372) : 0.00456
    const scale = s * zoom * (1 + p * 0.1)
    const gaze = y + s * gazeOffsets[id][key]
    const left = Math.round(x - atlas.anchor * scale)
    const up = Math.max(Math.round(bottom - atlas.height * scale), Math.round(gaze - eye * scale))
    const crop = Math.max(0, Math.round((top - up) / scale))
    figure
      .setPosition(left, up)
      .setScale(scale)
      .setFrame(key)
      .setCrop(0, crop, atlas.width, Math.min(atlas.height, Math.ceil((bottom - up) / scale)) - crop)
    fx.clear()
    const ax = left + fxX * scale,
      ay = up + fxY * scale
    const charge = clamp((p - 0.25) * 2.1)
    if (ay > top && ay < bottom && key >= 2) {
      const r = s * (0.018 + charge * 0.071) * (boosted ? 1.24 : 1)
      for (let i = 1; i < 6; i++) fx.fillStyle(color, 0.1).fillCircle(ax, ay, r * i * 0.34)
      star(fx, ax, ay, r * (0.75 + 0.25 * Math.sin(34 * p)), 0xfffded)
      if (key < 5)
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4 + 5 * p,
            rad = r * (2.6 - ((i * 0.37 + p * 3) % 1) * 2)
          const py = ay + Math.sin(a) * rad
          if (py > top && py < bottom) star(fx, ax + Math.cos(a) * rad, py, s * 0.011, color)
        }
    }
    if ((id === 'knight' || id === 'slayer') && key === 3) {
      const length = s * 0.36 * Math.sin((Math.PI * (p - 0.4)) / 0.27)
      fx.fillStyle(id === 'slayer' ? 0xff2613 : 0x52faff, 0.7).fillTriangle(
        x - 9,
        gaze - 2,
        x + length,
        gaze,
        x - 9,
        gaze + 2,
      )
      star(fx, x, gaze, s * 0.043, id === 'slayer' ? 0xffaf80 : 0xa1ffff)
    }
    if (release > 0 && key === 5) {
      const end = ax + (w - ax) * clamp(release * 1.7)
      const lineY = Math.min(bottom - s * 0.04, ay)
      if (id === 'dwarf') {
        for (let i = 0; i < 9; i++) {
          const dx = (i - 4) * release * s * 0.138
          const dy = -Math.sin(release * Math.PI) * s * (0.064 + ((i * 7) % 9) * 0.02)
          fx.fillStyle(i % 2 ? gold : color, 1 - release).fillTriangle(
            ax + dx,
            lineY + dy,
            ax + dx + 4,
            lineY + dy,
            ax + dx * 0.67,
            lineY + dy * 0.7,
          )
        }
      }
      fx.fillStyle(color, 0.9).fillTriangle(ax, lineY - 3, end, lineY, ax, lineY + 3)
      star(fx, end, lineY, s * 0.09, 0xffffda)
    }
    for (const sign of [-1, 1]) {
      const by = sign === 1 ? bottom : top
      fx.lineStyle(5, 0x120d24)
        .lineBetween(0, by, w, by)
        .lineStyle(2, gold)
        .lineBetween(0, by, w, by)
        .lineStyle(1, color, 0.68)
        .lineBetween(0, by + sign * 5, w, by + sign * 5)
      for (const dir of [-1, 1]) {
        const ex = dir < 0 ? w : 0
        fx.fillStyle(gold, 0.94).fillTriangle(ex, by, ex + dir * s * 0.23, by, ex, by - sign * s * 0.109)
        fx.fillStyle(0x191226).fillTriangle(ex, by, ex + dir * s * 0.16, by, ex, by - sign * s * 0.078)
        fx.lineStyle(1.5, gold, 0.85).lineBetween(ex, by - sign * s * 0.153, ex + dir * s * 0.321, by)
        star(fx, ex + dir * s * 0.237, by - sign * s * 0.042, s * 0.027, gold)
      }
    }
    const right = w * 0.705 + s * (enter * 0.36 + release * 0.12)
    if (s !== lastSize) {
      title.setFontSize(Math.round(s * 0.164))
      tag.setFontSize(Math.round(s * 0.052))
      lastSize = s
    }
    tag.setText(boosted ? '強 化 必 殺 技' : '必　殺　技').setPosition(right, y - s * 0.143)
    title.setPosition(right, y + s * 0.026)
    for (const sign of [-1, 1]) {
      const dot = right + sign * s * (boosted ? 0.201 : 0.166)
      const dy = y - s * 0.143
      star(fx, dot, dy, s * 0.021, gold)
      fx.fillStyle(gold).fillTriangle(
        dot + sign * 9,
        dy - 1,
        dot + sign * 9,
        dy + 1,
        dot + sign * s * 0.34,
        dy,
      )
      fx.lineStyle(1, gold, 0.78).lineBetween(
        right + sign * s * 0.051,
        y + s * 0.184,
        right + sign * s * 0.387,
        y + s * 0.184,
      )
    }
    star(fx, right, y + s * 0.184, s * 0.032, boosted ? gold : color)
  }
}
