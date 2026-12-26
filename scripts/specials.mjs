// Record real, isolated first-stage battles at 25 fps. No account or player data.
import { chromium } from 'playwright'
import sharp from 'sharp'
import { pathToFileURL } from 'node:url'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'

const dir = process.env.SHOTS || 'test-results'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({ channel: process.env.CHANNEL || 'chrome' })
const frames = []
const width = 960,
  pageHeight = 248
const delay = []
const poster = []
try {
  for (const [index, id] of ['knight', 'archer', 'mage', 'dwarf'].entries()) {
    const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, offline: true })
    page.setDefaultTimeout(6500)
    const button = (name) => page.getByRole('button', { name, exact: true }).click()
    await page.clock.install()
    await page.goto(pathToFileURL('offline/TYPEBOUND.html').href)
    await page.evaluate(() => document.fonts.ready)
    await button('開始冒險')
    await page.getByRole('radio').nth(index).click()
    await button('自訂文字')
    const passage = 'wind through the canopy and over the water. '.repeat(5)
    await page.locator('textarea').fill(passage)
    await button('進入第 1 關')
    await page.waitForSelector('canvas')
    await page.waitForTimeout(950)
    await page.clock.pauseAt(new Date((await page.evaluate(() => Date.now())) + 250))
    await page.keyboard.type(passage.slice(0, 19))
    await page.clock.runFor(2100)
    await page.keyboard.type(passage[19])
    const canvas = page.locator('.scene canvas')
    const clip = await canvas.boundingBox()
    assert.equal(await page.locator('.scene').getAttribute('data-hero'), id)
    for (let ms = 0; ms <= 1600; ms += 40) {
      if (ms) await page.clock.runFor(40)
      const img = await page.screenshot({ clip })
      if (ms === 640)
        poster.push({
          input: await sharp(img)
            .extract({ left: 0, top: 104, width: 1366, height: 232 })
            .png()
            .toBuffer(),
          top: index * 234,
          left: 0,
        })
      frames.push(
        await sharp(img).resize(width, pageHeight, { fit: 'fill' }).removeAlpha().raw().toBuffer(),
      )
      delay.push(ms === 1600 ? 320 : 40)
    }
    await page.close()
    console.log('Recorded', id)
  }
} finally {
  await browser.close()
}
await sharp({ create: { width: 1366, height: 934, channels: 3, background: '#101522' } })
  .composite(poster)
  .png()
  .toFile(dir + '/specials.png')
await sharp(Buffer.concat(frames), {
  raw: { width, height: pageHeight * frames.length, channels: 3, pageHeight },
})
  .webp({ quality: 86, effort: 3, loop: 0, delay })
  .toFile(dir + '/specials.webp')
const info = await sharp(dir + '/specials.webp', { animated: true }).metadata()
assert.ok(info.pages > 120)
console.log(info.pages, 'animated frames')
