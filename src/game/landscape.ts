import type Phaser from 'phaser'
import valley from '../assets/valley.webp'
import ridge from '../assets/ridge.png'
import grove from '../assets/grove.webp'
import path from '../assets/path.webp'
import verge from '../assets/verge.png'

const sources = { valley, ridge, grove, path, verge }
export function loadForest(scene: Phaser.Scene) {
  for (const [name, src] of Object.entries(sources)) scene.load.image(name, src)
}
export function forest(scene: Phaser.Scene, stage: number) {
  const layer = (name: keyof typeof sources, z: number) =>
    scene.add.image(0, 0, name).setOrigin(0.5, 0).setDepth(z)
  const sky = layer('valley', -9),
    firs = layer('ridge', -8),
    wood = layer('grove', -7)
  const road = layer('path', -6),
    leaves = layer('verge', 3)
  const tint = scene.add.graphics().setDepth(-5)
  return (w: number, h: number, time: number, quiet: boolean) => {
    const pan = quiet ? 0 : 0.84 * Math.max(0, 1 - time / 1.3) ** 2 + 0.15 * Math.sin(time * 0.24)
    const move = (img: Phaser.GameObjects.Image, travel: number, y: number, height: number) => {
      const width = Math.max(w * (1 + travel * 2.1), height * 2.2)
      img
        .setDisplaySize(Math.ceil(width), Math.ceil(height))
        .setPosition(Math.round(w * (0.5 + travel * pan)), Math.round(y))
    }
    move(sky, 0.012, 0, h * 0.85)
    move(firs, 0.035, h * 0.37, h * 0.44)
    move(wood, 0.061, -h * 0.07, h * 0.88)
    move(road, 0.087, h * 0.744, h * 0.31)
    move(leaves, 0.122, h * 0.805, h * 0.2)
    tint.clear()
    if (stage >= 5) {
      const [color, opacity] =
        stage === 10
          ? [0x2f144c, 0.42]
          : stage === 7
            ? [0xb03a32, 0.23]
            : stage === 6
              ? [0x0e3769, 0.32]
              : [0x285473, 0.17]
      tint.fillStyle(color, opacity).fillRect(0, 0, w, h)
    }
    if (quiet) return
    for (const [u, v] of [
      [0.136, 0.404],
      [0.87, 0.511],
      [0.842, 0.33],
      [0.188, 0.302],
    ]) {
      const x = wood.x + (u - 0.5) * wood.displayWidth,
        y = wood.y + v * wood.displayHeight
      for (let i = 1; i <= 3; i++)
        tint
          .fillStyle(0xffc430, 0.12 + 0.05 * Math.sin(time * 4 + u * 31))
          .fillCircle(x, y, h * 0.022 * i)
    }
    for (let i = 0; i < 22; i++) {
      const x = w * (0.5 + 0.012 * pan + (i % 2 ? 0.045 : 0.012) + 0.003 * Math.sin(i * 7))
      const y = h * (0.45 + ((time * 0.8 + i * 0.189) % 0.24))
      tint.fillStyle(0xedffff, 0.46).fillRect(Math.round(x), Math.round(y), 2, 3 + (i % 8))
    }
  }
}
