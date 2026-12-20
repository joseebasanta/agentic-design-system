import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep, join } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { providerAuthButtonDefaults } from '../src/components/ProviderAuthButton/ProviderAuthButton.defaults.ts'

// Run after build-storybook: verify the shipped documentation, defaults, assets, and preference CSS.
const root = fileURLToPath(new URL('../storybook-static/', import.meta.url))
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' }
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname)
    const path = resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname))
    if (!path.startsWith(resolve(root) + sep)) throw new Error('Invalid path')
    const data = await readFile(path)
    response.writeHead(200, { 'Content-Type': types[extname(path)] ?? 'application/octet-stream' })
    response.end(data)
  } catch { response.writeHead(404); response.end() }
})
await new Promise((done, fail) => { server.once('error', fail); server.listen(0, '127.0.0.1', done) })
const address = `http://127.0.0.1:${server.address().port}`
const id = 'components-providerauthbutton'
const screenshots = process.env.PROVIDER_AUTH_SCREENSHOTS || tmpdir()
let browser
try {
  const profilesSource = await readFile(new URL('../src/components/ProviderAuthButton/ProviderAuthButton.profiles.ts', import.meta.url), 'utf8')
  const assets = [...profilesSource.matchAll(/from '\.\/assets\/([^']+)'/g)].map(match => match[1])
  assert.equal(assets.length, 10)
  for (const asset of assets) {
    const data = await readFile(new URL(`../src/components/ProviderAuthButton/assets/${asset}`, import.meta.url))
    assert(data.length > 24, `${asset} must contain a source image`)
    if (asset.endsWith('.png')) {
      assert.equal(data.readUInt32BE(16), 20, `${asset} source width`)
      assert.equal(data.readUInt32BE(20), 20, `${asset} source height`)
    } else {
      const rootTag = data.toString('utf8').match(/<svg\b[^>]*>/)?.[0]
      assert(rootTag, `${asset} needs an SVG root`)
      for (const axis of ['width', 'height']) {
        const value = Number(rootTag.match(new RegExp(`${axis}="([^"]+)"`))?.[1])
        assert(value > 0 && value <= 20, `${asset} must preserve source glyph bounds within the 20 px slot`)
      }
    }
  }

  browser = await chromium.launch({ headless: true })
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
  page.setDefaultTimeout(15000)
  const errors = []
  const authRequests = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('request', request => { if (new URL(request.url()).pathname.startsWith('/auth/')) authRequests.push(request.url()) })
  await page.goto(`${address}/?path=/docs/${id}--docs`)
  const docs = page.frameLocator('#storybook-preview-iframe')
  await docs.locator('h1').filter({ hasText: 'ProviderAuthButton' }).first().waitFor()
  const table = docs.locator('.docblock-argstable').first()
  await table.locator('tbody tr').first().waitFor()
  const rows = await table.locator('tbody tr').evaluateAll(rows => rows.map(row => [...row.querySelectorAll('td')].map(cell => cell.textContent.trim())))
  const props = ['provider', 'children', 'onClick', 'href', 'iconOnly', 'fullWidth', 'disabled', 'loading', 'loadingMessage', 'aria-describedby']
  for (const prop of props) {
    const row = rows.find(cells => cells[0]?.replace('*', '').trim() === prop)
    assert(row, `Rendered API table is missing ${prop}`)
    assert(row[1].length > 30, `${prop} must have its extracted JSDoc description: ${JSON.stringify(row)}`)
    if (Object.hasOwn(providerAuthButtonDefaults, prop)) {
      assert(row[2].includes(String(providerAuthButtonDefaults[prop])), `${prop} documented default disagrees with runtime`)
    } else assert.equal(row[2], '—', `${prop} must not acquire an example default`)
  }
  assert(rows.find(row => row[0].startsWith('provider'))[0].includes('*'), 'provider is required')
  assert(rows.find(row => row[0].startsWith('children'))[0].includes('*'), 'children (the label) is required')
  for (const heading of ['Import', 'Use when', "Don't use when", 'Do / Don\'t', 'Props', 'Examples', 'Accessibility', 'Figma']) {
    await docs.locator('h2').filter({ hasText: new RegExp(`^${heading.replace(/[/]/g, '\\/')}$`) }).first().waitFor()
  }
  await page.screenshot({ path: join(screenshots, 'provider-auth-docs.png') })
  console.log('Verified all 10 extracted prop descriptions, required identity/name, runtime defaults, and the rendered MDX guide.')

  await page.goto(`${address}/iframe.html?id=${id}--provider-profiles&viewMode=story`)
  await page.waitForFunction(() => document.querySelectorAll('.ads-provider-auth').length === 28)
  await page.evaluate(() => document.fonts.ready)
  const pairings = await page.locator('.ads-provider-auth').evaluateAll(buttons => {
    const canvas = document.createElement('canvas'), context = canvas.getContext('2d')
    const luminance = color => {
      context.fillStyle = color; context.fillRect(0, 0, 1, 1)
      return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3).map(n => n / 255)
        .map(n => n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4)
        .reduce((sum, n, i) => sum + n * [0.2126, 0.7152, 0.0722][i], 0)
    }
    return buttons.map(button => {
      const css = getComputedStyle(button), a = luminance(css.color), b = luminance(css.backgroundColor)
      return { label: button.textContent, ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) }
    })
  })
  for (const pair of pairings) assert(pair.ratio >= 4.5, `${pair.label}: ${pair.ratio}:1`)
  await page.screenshot({ path: join(screenshots, 'provider-auth-profiles.png'), fullPage: true })
  console.log(`Verified 28 active text pairings in Light/Dark and Gray/Slate; minimum ${Math.min(...pairings.map(pair => pair.ratio)).toFixed(2)}:1. All 10 local marks preserve source glyph geometry within 20 px slots.`)

  await page.goto(`${address}/iframe.html?id=${id}--interaction-states&viewMode=story`)
  const pending = page.locator('.ads-provider-auth[data-loading]').first()
  await pending.waitFor()
  assert.notEqual(await pending.locator('.ads-provider-auth__spinner').evaluate(node => getComputedStyle(node).animationName), 'none')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal(await pending.locator('.ads-provider-auth__spinner').evaluate(node => getComputedStyle(node).animationName), 'none')
  assert.equal(await pending.evaluate(node => getComputedStyle(node).transitionDuration), '0s')
  assert.equal(await pending.getAttribute('aria-busy'), 'true')
  await page.emulateMedia({ forcedColors: 'active' })
  const focus = page.locator('.provider-preview-focus .ads-provider-auth').first()
  await focus.focus()
  assert.equal(await focus.evaluate(node => getComputedStyle(node).outlineStyle), 'solid')
  assert.equal(await focus.evaluate(node => getComputedStyle(node).outlineWidth), '2px')
  assert.equal(await pending.locator('.ads-provider-auth__spinner').evaluate(node => getComputedStyle(node).borderTopStyle), 'solid')
  console.log('Verified pending and focus feedback in reduced motion and forced colors.')

  await page.emulateMedia({ forcedColors: 'none', reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 320, height: 900 })
  await page.goto(`${address}/iframe.html?id=${id}--complete-labels&viewMode=story`)
  await page.locator('.ads-provider-auth').first().waitFor()
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), '320 px layout must not overflow')
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.evaluate(() => { document.documentElement.style.zoom = '4' })
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), '400% zoom must not clip the document')
  assert.deepEqual(authRequests, [], 'Stories must not start authentication requests')
  assert.deepEqual(errors, [], 'The documentation and examples must render without browser errors')
  console.log('Verified narrow/RTL reflow and 400% zoom; no real authentication requests or browser errors.')
} finally {
  await browser?.close()
  await new Promise(done => server.close(done))
}
