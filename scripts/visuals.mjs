// Capture a repeatable pose, an impact and an ultimate against a real offline build.
// Use a fresh browser context and a validated late-chapter fixture, never the player's save.
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'

const dir = process.env.SHOTS || 'test-results'
const url = process.env.GAME_URL || pathToFileURL('offline/TYPEBOUND.html').href
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({ channel: process.env.CHANNEL || 'chrome' })
try {
  const p = await browser.newPage({ viewport: { width: 1366, height: 768 }, offline: true })
  const errors = []
  p.on('pageerror', (e) => errors.push(String(e)))
  p.on('requestfailed', (r) => errors.push(r.url().slice(0, 80)))
  const button = (name) => p.getByRole('button', { name, exact: true }).click()
  const shot = (name) => p.screenshot({ path: dir + '/' + name + '.png' })
  await p.clock.install()
  await p.goto(url)
  await p.evaluate(() => document.fonts.ready)
  await button('開始冒險')
  await p.waitForTimeout(450)
  await shot('roster')
  await button('自訂文字')
  const passage =
    'wind stirs the emerald leaves as the knight crosses the old bridge. Beyond the trees, the morning sun lights a path to the castle.'
  await p.locator('textarea').fill(passage)
  await button('進入第 1 關')
  await p.waitForSelector('canvas')
  await p.waitForTimeout(1100)
  await shot('forest')
  const rect = await p.locator('.typing').boundingBox()
  await p.keyboard.type('win')
  await p.clock.pauseAt(new Date((await p.evaluate(() => Date.now())) + 450))
  await p.keyboard.type('d')
  await p.clock.runFor(184)
  await shot('contact')
  assert.deepEqual(await p.locator('.typing').boundingBox(), rect)
  await p.clock.resume()
  await p.keyboard.press('Escape')
  await button('返回主選單')
  await p.evaluate(() => {
    const key = 'typebound-v1'
    const save = JSON.parse(localStorage.getItem(key))
    save.unlocked = 10
    save.scores = Array(9).fill(100).concat(null)
    localStorage.setItem(key, JSON.stringify(save))
  })
  for (const [stage, id] of [
    [3, 'goblin'],
    [5, 'elite'],
  ]) {
    await p.reload()
    await button('開始冒險')
    await button('選擇關卡')
    await p
      .locator('.stages button')
      .nth(stage - 1)
      .click()
    await p.waitForSelector('canvas')
    await p.waitForTimeout(1100)
    assert.equal(await p.locator('.opponent .portrait').getAttribute('data-actor'), id)
    await shot(id)
    await p.keyboard.press('Escape')
    await button('返回主選單')
  }
  await p.reload()
  await button('開始冒險')
  await button('自訂文字')
  const drill = 'silver'.repeat(60)
  await p.locator('textarea').fill(drill)
  await button('進入第 10 關')
  await p.waitForSelector('canvas')
  await p.waitForTimeout(1200)
  await shot('throne')
  await p.clock.pauseAt(new Date((await p.evaluate(() => Date.now())) + 350))
  for (let i = 0; i < 99; i += 6) {
    await p.keyboard.type(drill.slice(i, Math.min(i + 6, 99)))
    await p.clock.runFor(765)
  }
  await p.keyboard.type(drill[99])
  await p.clock.runFor(338)
  assert.equal(await p.locator('.done').textContent(), drill.slice(0, 100))
  assert.equal(await p.locator('.combo strong').textContent(), '100')
  await shot('ultimate')
  await p.clock.resume()
  await p.keyboard.press('Escape')
  await p.locator('.pause-list').getByText('遊戲設定').click()
  await p.getByRole('switch', { name: '簡化視覺特效' }).check()
  await button('繼續戰鬥')
  await p.waitForTimeout(1500)
  const canvas = p.locator('canvas')
  // Element screenshots include the live HTML cooldown over the scene.
  const pixels = () => canvas.evaluate((c) => c.toDataURL())
  const first = await pixels()
  await p.waitForTimeout(400)
  assert.ok(first === (await pixels()), 'Quiet idle should hold still')
  await p.keyboard.type(drill.slice(100, 110))
  assert.equal((await p.locator('.done').textContent()).length, 110)
  assert.deepEqual(errors, [])
  console.log('Matched scene captures, 100 combo, reduced motion and fast input passed')
} finally {
  await browser.close()
}
