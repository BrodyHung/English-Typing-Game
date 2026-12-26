import { specials } from './art/specials.mjs'
import { decorations } from './art/interface.mjs'
import { scenery } from './art/scenery.mjs'
import { mkdir, readFile } from 'node:fs/promises'
import { sheet } from './art/pixels.mjs'
import { prepareHero } from './art/heroes.mjs'
import { prepareEnemy } from './art/monsters.mjs'
const target = 'src/assets/'
await mkdir(target, { recursive: true })
await specials(target)
await decorations(target)
await scenery(target)
const layout = JSON.parse(await readFile(target + 'clips.json', 'utf8'))
const { columns } = layout
const party = ['knight', 'archer', 'mage', 'dwarf', 'slayer', 'sylvan']
const sw = 180,
  sh = 168
const selection = sheet(sw * layout.heroes.idle, sh * party.length)
const indexed = (raster) => raster.png().png({ palette: true, colours: 256, dither: 0, effort: 5 })
async function pack(name, clips, paint) {
  const player = party.includes(name)
  const { width, height, center, floor } = player ? layout.player : layout.monster
  const count = Object.values(clips).reduce((a, b) => a + b)
  const atlas = sheet(width * columns, height * Math.ceil(count / columns))
  let index = 0
  for (const [action, n] of Object.entries(clips))
    for (let i = 0; i < n; i++) {
      const cel = sheet(width, height, floor + 1)
      paint(cel, name, action, i, n, center, floor - 1)
      for (let y = 0; y < height; y++)
        for (let x = 0; x < width; x++)
          if (
            cel.data[(y * width + x) * 4 + 3] &&
            (x === 0 || y === 0 || x === width - 1 || y === height - 1)
          ) {
            throw Error([name, action, i, x, y].join(' '))
          }
      const left = (index % columns) * width,
        top = Math.floor(index / columns) * height
      for (let y = 0; y < height; y++)
        cel.data.copy(atlas.data, ((top + y) * atlas.w + left) * 4, y * width * 4, (y + 1) * width * 4)
      if (action === 'idle' && player) {
        const offset = { knight: -23, slayer: -6, sylvan: 0, mage: -5, dwarf: 12, archer: 0 }[name]
        for (let j = 0; j < sh; j++) {
          const start = ((floor - sh + 3 + j) * width + center + offset - sw / 2) * 4
          cel.data.copy(
            selection.data,
            ((party.indexOf(name) * sh + j) * selection.w + i * sw) * 4,
            start,
            start + sw * 4,
          )
        }
      }
      if (index === 0)
        await cel
          .png()
          .trim({ threshold: 1 })
          .toFile(target + name + '-portrait.png')
      index++
    }
  await indexed(atlas).toFile(target + name + '.png')
  console.log(name, index, 'frames')
}
for (const id of party) await pack(id, layout.heroes, await prepareHero(id))
await indexed(selection).toFile(target + 'selection.png')
for (const id of ['slime', 'goblin', 'elite', 'troll'])
  await pack(id, layout.enemies, await prepareEnemy(id, layout.standing[id]))
