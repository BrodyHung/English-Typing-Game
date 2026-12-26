import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { mkdir, readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir = process.env.SHOTS || 'test-results'
await mkdir(dir, { recursive: true })
const layout = JSON.parse(await readFile('src/assets/clips.json', 'utf8'))
const browser = await chromium.launch({ channel: process.env.CHANNEL || 'chrome' })
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, offline: true })
  page.setDefaultTimeout(6500)
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('requestfailed', (r) => errors.push(r.url().slice(0, 80)))
  await page.goto(pathToFileURL('offline/Art-Preview.html').href)
  const button = (name) => page.getByRole('button', { name, exact: true }).click()
  await button('暫停')
  const roster = page.locator('nav button')
  const select = page.locator('.clip-list button')
  const strip = page.locator('.contact button')
  assert.equal(await roster.count(), 8)
  await page.locator('select').selectOption('5')
  await button('透明格線')
  await button('上一格')
  await button('下一格')
  for (let j = 0; j < 8; j++) {
    await roster.nth(j).click()
    const counts = Object.values(j < 4 ? layout.heroes : layout.enemies)
    assert.equal(await select.count(), counts.length)
    for (const [k, count] of counts.entries()) {
      await select.nth(k).click()
      assert.equal(await strip.count(), count)
      await strip.last().click()
      assert.match(await page.locator('output').textContent(), new RegExp(count + ' / 0?' + count + '$'))
      await button('下一格')
      assert.ok((await page.locator('output').textContent()).startsWith('01 /'))
    }
    assert.equal(
      await page
        .locator('img.atlas')
        .first()
        .evaluate(async (img) => {
          await img.decode()
          return img.naturalWidth
        }),
      (j < 4 ? layout.player : layout.monster).width * layout.columns,
    )
  }
  await roster.nth(1).click()
  await page.locator('aside').getByRole('button', { name: '妖精弓手', exact: true }).click()
  assert.equal(await page.locator('aside h2').textContent(), '妖精弓手')
  assert.equal(await page.locator('details a').first().getAttribute('download'), 'sylvan.png')
  await roster.first().click()
  await page.locator('aside').getByRole('button', { name: '哥布林殺手', exact: true }).click()
  assert.equal(await page.locator('aside h2').textContent(), '哥布林殺手')
  await select.nth(7).click()
  await strip.nth(8).click()
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: dir + '/preview.png' })
  await button('播放')
  await page.waitForFunction(() => !document.querySelector('output').textContent.startsWith('09'))
  await button('暫停')
  await page.locator('a[href="#specials"]').click()
  const show = page.locator('.special-view')
  const timeline = show.getByRole('slider')
  const canvas = show.locator('canvas')
  await canvas.waitFor()
  const capture = () => canvas.evaluate((c) => c.toDataURL())
  const shots = new Set()
  for (const [i, id] of ['knight', 'archer', 'mage', 'dwarf', 'slayer', 'sylvan'].entries()) {
    await show.locator('.moves button').nth(i).click()
    await page.waitForFunction(() => document.querySelector('.playhead input').valueAsNumber > 60)
    await timeline.fill('515')
    await page.waitForTimeout(100)
    const still = await capture()
    shots.add(still)
    await timeline.fill('895')
    await page.waitForTimeout(100)
    assert.notEqual(await capture(), still, id + ' release')
  }
  assert.equal(shots.size, 6)
  await show.getByRole('checkbox').check()
  await button('重播特寫')
  await show.getByRole('button', { name: '重播特寫' }).waitFor()
  await timeline.fill('670')
  await page.waitForTimeout(120)
  await show.screenshot({ path: dir + '/special-preview.png' })
  await page.locator('a[href="#bestiary"]').click()
  const bestiary = page.locator('.bestiary')
  await bestiary.screenshot({ path: dir + '/bestiary.png' })
  for (const [row, id] of Object.keys(layout.standing).entries()) {
    const samples = bestiary.locator('section').nth(row)
    for (const [col, frame] of ['01 / 08', '06 / 06', '05 / 10'].entries()) {
      await samples.locator('button').nth(col).click()
      assert.equal(
        await page.locator('aside h2').textContent(),
        await samples.locator('h3').textContent(),
        id,
      )
      assert.equal(await page.locator('output').textContent(), frame)
    }
  }
  await page.locator('a[href="#cast"]').click()
  const cast = page.locator('.cast')
  await cast.screenshot({ path: dir + '/cast.png' })
  // A wide sword or cape must not force the knight into a smaller scale.
  for (const [width, height] of [
    [1920, 1080],
    [1280, 720],
    [1366, 768],
  ]) {
    await page.setViewportSize({ width, height })
    const [knight, archer] = await cast.locator('.full-figure img').evaluateAll((images) =>
      images.map((img) => {
        const box = img.getBoundingClientRect()
        return { height: box.height, base: box.bottom }
      }),
    )
    assert.ok(Math.abs(knight.base - archer.base) < 2, 'Heroes must share the same ground line')
    assert.ok(Math.abs(knight.height / archer.height - 1) < 0.06, 'Check knight height at ' + width)
  }
  const figure = cast.getByRole('button', { name: '精靈弓手待機動畫' })
  await figure.click()
  assert.equal(await page.locator('aside h2').textContent(), '精靈弓手')
  assert.equal(await select.first().getAttribute('aria-pressed'), 'true')
  assert.deepEqual(errors, [])
  console.log('Offline art viewer: all 56 clips, stepping, wrapping and playback passed')
} finally {
  await browser.close()
}
