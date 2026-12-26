// End-to-end check from a clean, temporary browser context. No debug features or save injection.
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir = process.env.SHOTS || 'test-results'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({ channel: process.env.CHANNEL || 'chrome' })
const p = await browser.newPage({ viewport: { width: 1366, height: 768 } })
const url = process.env.GAME_URL || pathToFileURL('offline/TYPEBOUND.html').href
const problems = []
p.on('pageerror', (e) => {
  console.error(e)
  problems.push(e.message)
})
p.on('console', (e) => {
  if (e.type() === 'error') {
    problems.push(e.text())
    console.error(e.text().slice(0, 240))
  }
})
p.setDefaultTimeout(8500)
const button = (name) => p.getByRole('button', { name, exact: true }).click()
const shot = async (name) => {
  await p.waitForTimeout(350)
  await p.screenshot({ path: dir + '/' + name + '.png' })
}
const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem('typebound-v1')))
const wait = async () => {
  await p.waitForSelector('.scene canvas')
  await p.waitForTimeout(880)
  assert.equal(await p.locator('canvas').count(), 1)
  const hasSprites = await p
    .locator('canvas')
    .evaluate((c) => new Set(c.getContext('2d').getImageData(0, 0, c.width, c.height).data).size > 80)
  assert.ok(hasSprites, 'Scene must render')
}
const copy = () => p.locator('.done').textContent()
const cursorVisible = async () => {
  const cursor = await p.locator('.cursor').boundingBox()
  const area = await p.locator('.copy').boundingBox()
  assert.ok(
    cursor.y >= area.y - 1 && cursor.y + cursor.height <= area.y + area.height + 1,
    JSON.stringify({ cursor, area }),
  )
}
try {
  await p.clock.install()
  await p.goto(url)
  await p.keyboard.press('ArrowDown')
  await p.keyboard.press('Enter')
  await p.waitForSelector('.categories')
  await p.getByRole('radio', { name: '星辰法師' }).click()
  await button('自訂文字')
  // Keep the scrolling and manual indent checks before a second special clears stage one.
  const lines = Array.from({ length: 10 }, (_, i) => '    x=' + i)
  await p.locator('textarea').fill(['if x:', ...lines].join('\n'))
  await p.locator('input[type=checkbox]').check()
  await button('進入第 1 關')
  await wait()
  await p.keyboard.press('Control+v')
  assert.equal(await copy(), '')
  await p.keyboard.type('if x:')
  await p.keyboard.press('Enter')
  assert.equal(await copy(), 'if x:\n    ')
  await p.keyboard.type('z')
  await p.waitForSelector('.wrong')
  await p.keyboard.press('Backspace')
  for (let i = 0; i < 6; i++) {
    await p.keyboard.type('x=' + i)
    await p.keyboard.press('Enter')
    await cursorVisible()
  }
  await shot('indent')
  await p.evaluate(() => window.dispatchEvent(new Event('blur')))
  await p.waitForSelector('.pause-list')
  await shot('pause')
  assert.equal(await p.locator('.battle').evaluate((e) => e.inert), true)
  await p.locator('.pause-list').getByText('遊戲設定').click()
  await p.locator('[role=switch]').first().uncheck()
  await button('繼續戰鬥')
  await p.keyboard.type('x=6')
  await p.keyboard.press('Enter')
  await p.keyboard.press('Tab')
  assert.ok((await copy()).endsWith('x=6\n    '))
  await cursorVisible()
  await p.keyboard.press('Escape')
  await button('返回主選單')
  assert.equal((await saved()).lifetime.Python.incorrect, 1)
  assert.equal((await saved()).history[0].result, 'exit')
  console.log('Custom Python, scroll tracking, Tab, correction, pause and settings passed')
  await button('開始冒險')
  await p.getByRole('radio', { name: '矮人戰士' }).click()
  await button('常用單字')
  await button('進入第 1 關')
  await wait()
  const words = await p.locator('.copy').textContent()
  await p.keyboard.type(words[0])
  await p.keyboard.press('Escape')
  await p.clock.fastForward(25000)
  await p.keyboard.press('Escape')
  assert.equal(await p.locator('.player .hp-info > div:first-child span').textContent(), '100 / 100')
  for (let i = 0; i < 12; i++) await p.clock.fastForward(12100)
  await p.waitForSelector('.outcome')
  await shot('defeat')
  assert.equal((await saved()).history[0].result, 'loss')
  await button('重新挑戰')
  await wait()
  await p.keyboard.press('Escape')
  await button('返回主選單')
  console.log('Timed enemy attacks, loss and retry passed')
  await button('自由練習')
  await p.getByRole('radio', { name: '精靈弓手' }).click()
  await button('自訂文字')
  await p.locator('input[type=checkbox]').uncheck()
  const text = 'knight forest magic leaf golden green castle sword river shadow '.repeat(70)
  await p.locator('textarea').fill(text)
  await button('進入第 1 關')
  let cursor = 0
  for (let i = 1; i <= 10; i++) {
    await wait()
    assert.equal((await copy()).length, cursor)
    if (i === 5 || i === 10) await shot(i === 5 ? 'elite' : 'boss')
    if (i === 1) {
      await p.keyboard.type(text.slice(0, 12))
      await p.clock.fastForward(19100)
      await p.keyboard.type(text.slice(12, 75))
    } else {
      await p.keyboard.type(text.slice(cursor, cursor + 265))
    }
    await p.waitForSelector('.outcome')
    cursor = (await copy()).length
    const save = await saved()
    assert.equal(save.history[0].hero, 'archer')
    assert.equal(await p.locator('.player strong').textContent(), '精靈弓手')
    assert.equal(save.unlocked, Math.min(10, i + 1))
    assert.equal(save.defeated, i)
    assert.equal(save.history[0].result, 'win')
    if (i === 1 || i === 10) await shot(i === 1 ? 'victory' : 'clear')
    console.log('Stage', i, 'cleared. Cumulative position', cursor)
    if (i < 10) await button('下一關')
  }
  await button('返回主選單')
  await p.reload()
  await button('練習紀錄')
  await shot('records')
  assert.equal((await saved()).defeated, 10)
  await button('返回')
  await button('遊戲設定')
  await shot('settings')
  const downloading = p.waitForEvent('download')
  await button('匯出存檔')
  const file = await (await downloading).path()
  p.once('dialog', (dialog) => dialog.accept())
  await button('重設進度')
  assert.equal((await saved()).defeated, 0)
  assert.equal((await saved()).hero, 'knight')
  p.once('dialog', (dialog) => dialog.accept())
  await p.locator('input[type=file]').setInputFiles(file)
  await p.waitForFunction(() => JSON.parse(localStorage.getItem('typebound-v1')).defeated === 10)
  assert.equal((await saved()).hero, 'archer')
  assert.deepEqual(problems, [])
  console.log('Chapter, local persistence, export, confirmed reset and import passed')
} finally {
  await browser.close()
}
