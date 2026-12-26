import sharp from 'sharp'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { mkdir } from 'node:fs/promises'

const dir = process.env.SHOTS || 'test-results'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({ channel: process.env.CHANNEL || 'chrome' })
try {
  for (const [hero, skin, base, name, skill, key, row] of [
    ['knight', 'slayer', '銀甲騎士', '哥布林殺手', '赤瞳突刺', '1', '80%'],
    ['archer', 'sylvan', '精靈弓手', '妖精弓手', '森光流矢', '2', '100%'],
  ]) {
    const p = await browser.newPage({ viewport: { width: 1366, height: 768 }, offline: true })
    const errors = []
    p.on('pageerror', (e) => errors.push(String(e)))
    p.on('requestfailed', (r) => errors.push(r.url().slice(0, 50)))
    p.setDefaultTimeout(7000)
    const button = (name) => p.getByRole('button', { name, exact: true })
    const click = (name) => button(name).click()
    const shot = (name) => p.screenshot({ path: dir + '/' + name + '.png' })
    const read = () => p.evaluate(() => JSON.parse(localStorage.getItem('typebound-v1')))
    const words = 'wind star light arrow shield brave silver dream sword fire magic shadow gold '.repeat(
      4,
    )
    const buy = '解鎖並換上 · 60 金幣'
    await p.clock.install()
    await p.goto(pathToFileURL('offline/TYPEBOUND.html').href)
    await click('開始冒險')
    await p.keyboard.press('2')
    await click('英雄造型')
    assert.ok(await button(buy).isDisabled())
    await p.keyboard.press('3')
    await p.keyboard.press('Escape')
    await p.locator('dialog').waitFor({ state: 'hidden' })
    assert.equal((await read()).hero, 'archer')
    await p.evaluate((archer) => {
      const save = JSON.parse(localStorage.getItem('typebound-v1'))
      if (archer) save.wardrobe = { version: 1, slayer: 'equipped' }
      else delete save.wardrobe
      save.gold = 60
      localStorage.setItem('typebound-v1', JSON.stringify(save))
    }, hero === 'archer')
    await p.reload()
    await click('自由練習')
    await click('英雄造型')
    if (hero === 'knight') await click('騎士')
    assert.equal(await p.locator('.fitting strong').textContent(), name)
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(400)
    for (const [width, height] of [
      [1920, 1080],
      [1280, 720],
      [1366, 768],
    ]) {
      await p.setViewportSize({ width, height })
      await p.waitForTimeout(120)
      assert.ok(await p.locator('dialog').evaluate((d) => d.scrollHeight <= d.clientHeight))
      await shot(skin + '-wardrobe-' + width)
    }
    await click('試演攻擊')
    await p.waitForSelector('.attack-demo')
    await p.waitForTimeout(339)
    await shot(skin + '-demo')
    assert.equal((await read()).gold, 60)
    await click(buy)
    assert.equal((await read()).gold, 0)
    assert.equal((await read()).wardrobe[skin], 'equipped')
    await click('返回選角')
    await p.reload()
    await click('自由練習')
    await click('英雄造型')
    await click(base)
    await click('換上造型')
    assert.equal((await read()).wardrobe[skin], 'owned')
    await click(name)
    await click('換上造型')
    await click('返回選角')
    await p.keyboard.press('4')
    await p.keyboard.press(key)
    await p.waitForTimeout(400)
    assert.equal(
      await p
        .locator('.roster [data-hero=' + hero + '] .hero-idle')
        .evaluate((el) => getComputedStyle(el).backgroundPositionY),
      row,
    )
    await shot(skin + '-roster')
    await click('自訂文字')
    await p.locator('textarea').fill(words)
    await click('選擇關卡')
    await p.locator('.stages button').first().click()
    await p.waitForSelector('.scene canvas')
    await p.waitForTimeout(1150)
    assert.equal(await p.locator('.player strong').textContent(), name)
    assert.equal(await p.locator('.scene').getAttribute('data-art'), skin)
    const portrait = await p.locator('.player img').getAttribute('src')
    await shot(skin + '-battle')
    await p.clock.pauseAt(new Date((await p.evaluate(() => Date.now())) + 400))
    await p.keyboard.type(words.slice(0, 19))
    await p.clock.runFor(1900)
    const clip = await p.locator('.scene canvas').boundingBox()
    const recording = []
    const delay = []
    async function advance(ms) {
      while (ms > 0) {
        const dt = process.env.RECORD_SKIN ? Math.min(40, ms) : ms
        if (process.env.RECORD_SKIN) {
          const buffer = await p.screenshot({ clip })
          recording.push(
            await sharp(buffer).resize(960, 248, { fit: 'fill' }).removeAlpha().raw().toBuffer(),
          )
          delay.push(dt)
        }
        await p.clock.runFor(dt)
        ms -= dt
      }
    }
    await p.keyboard.type(words[19])
    await advance(600)
    assert.equal(await p.locator('.power span').textContent(), skill)
    await shot(skin + '-special')
    await p.keyboard.type(words.slice(20, 22))
    assert.equal(await p.locator('.done').textContent(), words.slice(0, 22))
    if (hero === 'archer') {
      await advance(560)
      await shot('sylvan-flight')
      await advance(120)
    } else await advance(600)
    await shot(skin + '-impact')
    if (process.env.RECORD_SKIN) {
      await advance(400)
      delay[delay.length - 1] = 500
      await sharp(Buffer.concat(recording), {
        raw: { width: 960, height: 248 * recording.length, pageHeight: 248, channels: 3 },
      })
        .webp({ quality: 90, loop: 0, delay })
        .toFile(dir + '/' + skin + '.webp')
    }
    await p.clock.resume()
    await p.keyboard.type(words.slice(22, 70))
    await p.waitForSelector('.outcome')
    assert.equal(await p.locator('.outcome img').getAttribute('src'), portrait)
    const save = await read()
    assert.equal(save.gold, 15)
    assert.equal(save.history[0].art, skin)
    if (hero === 'archer') assert.equal(save.wardrobe.slayer, 'equipped')
    assert.equal(save.history[0].hero, hero)
    assert.deepEqual(errors, [])
    console.log(skin, 'verified preview, purchase, reload, free swaps, typing, special and reward')
    await p.close()
  }
} finally {
  await browser.close()
}
