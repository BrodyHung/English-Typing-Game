import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir = process.env.SHOTS || 'test-results'
const url = process.env.GAME_URL || 'https://game.test/English-Typing-Game/'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({ channel: process.env.CHANNEL || 'chrome', headless: true })
const errors = []
async function visit(width, height) {
  const p = await browser.newPage({ viewport: { width, height } })
  p.setDefaultTimeout(7500)
  p.on('pageerror', (e) => {
    console.error(e)
    errors.push(String(e))
  })
  p.on('console', (e) => {
    if (e.type() === 'error') {
      console.error(e.text())
      errors.push(e.text())
    }
  })
  if (!process.env.GAME_URL)
    await p.route('**/*', (route) => {
      const path = route.request().url().slice(url.length)
      if (
        !route.request().url().startsWith(url) ||
        (!/^assets\/[a-z0-9_.-]+$/i.test(path) && path !== '')
      )
        return route.fulfill({ status: 204 })
      return route.fulfill({ path: 'dist/' + (path || 'index.html') })
    })
  await p.clock.install()
  await p.goto(url)
  const button = (name) => p.getByRole('button', { name, exact: true }).click()
  const shot = async (name) => {
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(330)
    await p.screenshot({ path: dir + '/' + name + '-' + width + '.png' })
    assert.equal(await p.evaluate(() => document.documentElement.scrollHeight), height)
  }
  const battle = async () => {
    await p.waitForSelector('.scene canvas')
    await p.waitForTimeout(980)
    await p.waitForSelector('.cursor')
    assert.equal(await p.locator('.scene canvas').count(), 1)
  }
  await p.waitForSelector('h1')
  await shot('menu')
  await button('開始冒險')
  const roster = p.getByRole('radio')
  assert.equal(await roster.count(), 4)
  const index = width === 1280 ? 1 : width === 1366 ? 2 : 3
  await p.keyboard.press(String(index + 1))
  assert.equal(await roster.nth(index).getAttribute('aria-checked'), 'true')
  const pick = await roster.nth(index).getAttribute('aria-label')
  await shot('practice')
  assert.ok(
    await p
      .locator('.preparation')
      .evaluate((el) => el.scrollWidth === el.clientWidth && el.scrollHeight === el.clientHeight),
  )
  await button('選擇關卡')
  await shot('stages')
  await p.locator('.stages button').first().click()
  await battle()
  assert.equal(await p.locator('.player strong').textContent(), pick)
  await shot('battle')
  const text = await p.locator('.copy').textContent()
  const rect = await p.locator('.typing').boundingBox()
  await p.keyboard.type(text.slice(0, 10), { delay: 45 })
  await p.clock.fastForward(9200)
  await p.keyboard.type(text.slice(10, 22), { delay: 45 })
  assert.equal(await p.locator('.done').textContent(), text.slice(0, 22))
  assert.deepEqual(await p.locator('.typing').boundingBox(), rect)
  await shot('combo')
  await p.keyboard.press('Escape')
  await p.waitForSelector('.pause-list')
  await p.locator('.pause-list').getByText('切換練習').click()
  await button('休閒模式')
  await button('Python')
  await p.locator('select').selectOption({ label: '機器人運算' })
  await button('進入第 1 關')
  await battle()
  await shot('python')
  assert.equal(await p.locator('.player strong').textContent(), pick)
  assert.ok(await p.locator('.code .copy').isVisible())
  console.log(width, height, 'screen checks passed')
  await p.close()
}
try {
  for (const [w, h] of [
    [1366, 768],
    [1280, 720],
    [1920, 1080],
  ])
    await visit(w, h)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
