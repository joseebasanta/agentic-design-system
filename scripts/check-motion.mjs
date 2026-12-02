import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, resolve, sep } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

// Run after build-storybook. Exercise the shipped CSS with real browser preferences.
const root = fileURLToPath(new URL('../storybook-static/', import.meta.url))
const source = JSON.parse(await readFile(new URL('../tokens/motion.tokens.json', import.meta.url), 'utf8'))
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png' }
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname)
    const path = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname))
    if (!path.startsWith(resolve(root) + sep)) throw new Error('Invalid path')
    const data = await readFile(path)
    response.writeHead(200, { 'Content-Type': types[extname(path)] ?? 'application/octet-stream' })
    response.end(data)
  } catch {
    response.writeHead(404)
    response.end()
  }
})
await new Promise((done, fail) => { server.once('error', fail); server.listen(0, '127.0.0.1', done) })
const address = `http://127.0.0.1:${server.address().port}`
let browser
let page
try {
  browser = await chromium.launch({ headless: true })
  page = await browser.newPage({ reducedMotion: 'no-preference', viewport: { width: 1440, height: 1000 } })
  page.setDefaultTimeout(15000)
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto(`${address}/?path=/docs/foundations-motion--docs`)
  await page.locator('[data-item-id="foundations-motion--docs"]').waitFor()
  const docs = page.frameLocator('#storybook-preview-iframe')
  await docs.locator('h1').filter({ hasText: 'Motion' }).waitFor()
  await docs.locator('h2').filter({ hasText: 'Reduced motion' }).waitFor()
  console.log('Verified Motion documentation in Storybook navigation and the rendered guide.')

  await page.goto(`${address}/iframe.html?id=foundations-motion--speeds&viewMode=story`)
  // Storybook's interaction test replays every specimen twice. Wait for its completion.
  await page.waitForFunction(() => [...document.querySelectorAll('[data-motion-speed]')].length === 5 &&
    [...document.querySelectorAll('[data-motion-speed] [role="status"]')].every((node) => node.textContent.includes('replay 2')))
  for (const token of source.durations) {
    const card = page.locator(`[data-motion-speed="${token.key}"]`)
    const timing = await card.locator('.ads-motion-dissolve__to').evaluate((element) => {
      const css = getComputedStyle(element)
      return { duration: css.transitionDuration, delay: css.transitionDelay, easing: css.transitionTimingFunction }
    })
    assert.equal(Number.parseFloat(timing.duration) * 1000, token.milliseconds)
    assert.equal(timing.delay, '0s')
    assert.equal(timing.easing, source.easing.value)
  }
  const slow = page.locator('[data-motion-speed="extra-slow"]')
  await slow.getByRole('button').press('Enter')
  await page.waitForFunction(() => document.querySelector('[data-motion-speed="extra-slow"] .ads-motion-dissolve__to')
    .getAnimations().some((animation) => animation.playState === 'running'))
  const intermediate = await slow.locator('.ads-motion-dissolve__to').evaluate((element) => {
    const animation = element.getAnimations()[0]
    animation.pause()
    animation.currentTime = 250
    return { opacity: Number(getComputedStyle(element).opacity), duration: animation.effect.getTiming().duration }
  })
  assert.equal(intermediate.duration, 500)
  assert(intermediate.opacity > 0 && intermediate.opacity < 1)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForFunction(() => {
    const element = document.querySelector('[data-motion-speed="extra-slow"] .ads-motion-dissolve__to')
    return element.getAnimations().length === 0 && getComputedStyle(element).opacity === '1'
  })
  console.log('Verified an actual 500 ms dissolve, intermediate opacity, and immediate completion when reduced motion changes mid-transition.')

  await page.locator('[data-motion-preference]').filter({ hasText: 'reduced motion' }).waitFor()
  for (const token of source.durations) {
    const card = page.locator(`[data-motion-speed="${token.key}"]`)
    await card.getByRole('button').press('Space')
    await page.waitForFunction((key) => document.querySelector(`[data-motion-speed="${key}"] [data-active]`)
      .getAttribute('data-active') === 'true', token.key)
    const state = await card.locator('.ads-motion-dissolve').evaluate((element) => ({
      from: getComputedStyle(element.firstElementChild).opacity,
      to: getComputedStyle(element.lastElementChild).opacity,
      duration: getComputedStyle(element.lastElementChild).transitionDuration,
      animations: element.getAnimations({ subtree: true }).length,
    }))
    assert.deepEqual(state, { from: '0', to: '1', duration: '0s', animations: 0 })
  }
  const surface = slow.locator('.motion-docs__surface--active')
  const lightColor = await surface.evaluate((element) => getComputedStyle(element).backgroundColor)
  await page.getByLabel('Appearance').selectOption('dark')
  assert.notEqual(await surface.evaluate((element) => getComputedStyle(element).backgroundColor), lightColor)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.locator('[data-motion-preference]').filter({ hasText: 'dissolve enabled' }).waitFor()
  assert.equal(await slow.locator('.ads-motion-dissolve__to').evaluate((element) => getComputedStyle(element).transitionDuration), '0.5s')
  assert.deepEqual(errors, [])
  console.log('Verified all five keyboard replay controls under reduced motion, product theme switching, preference restoration, and no browser errors.')
} catch (error) {
  if (page) {
    console.error('Browser diagnostics', await Promise.all(page.frames().map(async (frame) => ({
      url: frame.url(), content: (await frame.locator('body').innerText().catch(() => '')).slice(0, 4000),
    }))))
    await page.screenshot({ path: join(tmpdir(), 'agentic-motion-browser.png'), fullPage: true }).catch(() => {})
  }
  throw error
} finally {
  await browser?.close()
  await new Promise((done) => server.close(done))
}
