import { describe, expect, it } from 'vitest'
import sharp from 'sharp'
import special from '../src/assets/special.json'
import { artIds } from '../src/data/heroes'
import { frame, layout, playerClips, enemyClips, artworkSheets } from '../src/game/atlas'
import { appearances } from '../src/data/heroes'
import { resolve } from 'node:path'
describe('atlas contract', () => {
  it('matches the requested hero animation lengths', () => {
    expect(layout.heroes).toMatchObject({
      idle: 8,
      walk: 8,
      strike: 10,
      heavy: 14,
      hit: 6,
      death: 12,
      victory: 10,
      ultimate: 20,
    })
  })
  it.each(artIds)('%s has six distinct close-ups with eye and weapon markers', async (id) => {
    const { width, height, anchor, sources } = special
    const file = sharp(resolve('src/assets', id + '-special.png'))
    const meta = await file.metadata()
    expect([meta.width, meta.height]).toEqual([3 * width, 2 * height])
    expect(sources[id]).toHaveLength(6)
    const poses = new Set<string>()
    for (const [i, [eye, x, y]] of sources[id].entries()) {
      const mask = await file
        .clone()
        .extract({ left: (i % 3) * width, top: Math.floor(i / 3) * height, width, height })
        .extractChannel('alpha')
        .raw()
        .toBuffer()
      expect(mask[eye * width + anchor], id + ' eye ' + i).toBeGreaterThan(0)
      expect(mask[y * width + x], id + ' light ' + i).toBeGreaterThan(0)
      poses.add(mask.toString('base64'))
    }
    expect(poses.size).toBe(6)
  })
  it('keeps the knight’s lowered sword and boots planted throughout the idle cycle', async () => {
    const { width, floor } = layout.player
    const { data, info } = await sharp(resolve('src/assets/knight.png'))
      .extractChannel('alpha')
      .raw()
      .toBuffer({ resolveWithObject: true })
    const row = (i: number) => {
      const start = (floor - 3) * info.width + i * width
      return data.subarray(start, start + width)
    }
    // A scan just above the floor crosses the tip, near boot and far boot.
    const baseline = row(playerClips.idle.first)
    const contacts = Array.from(baseline).filter((alpha, x) => alpha && !baseline[x - 1])
    expect(contacts).toHaveLength(3)
    for (let i = 1; i < playerClips.idle.count; i++) {
      expect(row(playerClips.idle.first + i)).toEqual(baseline)
    }
  })
  it('keeps each enemy at its intended height on the shared pixel grid with stable idle contacts', async () => {
    const { width, height, floor } = layout.monster
    for (const [id, expected] of Object.entries(layout.standing)) {
      const { data, info } = await sharp(resolve('src/assets', id + '.png'))
        .extractChannel('alpha')
        .raw()
        .toBuffer({ resolveWithObject: true })
      const contacts = new Set<string>()
      for (let i = 0; i < enemyClips.idle.count; i++) {
        const row = (y: number) =>
          data.subarray(y * info.width + i * width, y * info.width + (i + 1) * width)
        const rows = Array.from({ length: height }, (_, y) => row(y)).filter((line) =>
          line.includes(255),
        )
        expect(Math.abs(rows.length - expected), id).toBeLessThanOrEqual(id === 'slime' ? 6 : 4)
        contacts.add(row(floor - 3).toString('base64'))
      }
      expect(contacts.size, id).toBe(1)
    }
  })
  for (const id of Object.keys(artworkSheets))
    it(id + ' has distinct, grounded and padded animation cels', async () => {
      const clips = id in appearances ? playerClips : enemyClips
      const { columns } = layout
      const { width, height, floor } = id in appearances ? layout.player : layout.monster
      const { data, info } = await sharp(resolve('src/assets', id + '.png'))
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true })
      expect(info.width).toBe(columns * width)
      let index = 0
      for (const [name, clip] of Object.entries(clips)) {
        const drawings = new Set<string>()
        expect(frame(clip, 0)).toBe(index)
        for (let k = 0; k < clip.count; k++, index++) {
          const x = (index % columns) * width,
            y = Math.floor(index / columns) * height
          const rgba = Buffer.alloc(width * height * 4)
          for (let v = 0; v < height; v++) {
            const start = ((y + v) * info.width + x) * 4
            data.copy(rgba, v * width * 4, start, start + width * 4)
          }
          let low = 0,
            edge = false
          for (let p = 0; p < width * height; p++)
            if (rgba[p * 4 + 3]) {
              low = Math.floor(p / width)
              if (p % width === 0 || p % width === width - 1 || p < width) edge = true
            }
          expect(edge, name + ' ' + k).toBe(false)
          expect(Math.abs(floor - low), name + ' ' + k).toBeLessThanOrEqual(3)
          drawings.add(rgba.toString('base64'))
        }
        expect(drawings.size, name).toBe(clip.count)
        expect(frame(clip, 1)).toBe(index - 1)
      }
      expect(info.height).toBe(Math.ceil(index / columns) * height)
    })
})
