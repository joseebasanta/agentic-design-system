// Consumer smoke test for the packed library (run after `npm run build:lib`).
// Installs the tarball into a fresh app outside the repo, then checks that:
//   - strict TypeScript accepts the documented imports and rejects removed props
//   - Vite dev (with dependency prebundling) and production builds both work
//   - components render with their styles, fonts and lazily loaded icons
import assert from 'node:assert/strict'
import { execFileSync, spawn } from 'node:child_process'
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const repo = fileURLToPath(new URL('..', import.meta.url))
const pkg = JSON.parse(await readFile(path.join(repo, 'package.json'), 'utf8'))
const run = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8' })
const app = await mkdtemp(path.join(process.env.PACKAGE_CHECK_DIR || tmpdir(), 'ads-consumer-'))
const keep = process.env.KEEP_PACKAGE_CHECK === '1'

let browser, server, dev
try {
  // 1. Pack exactly what would be published.
  const tarball = path.join(app, run('npm', ['pack', '--silent', '--pack-destination', app], repo).trim().split('\n').pop())
  const listing = run('tar', ['-tzf', tarball], app).split('\n')
  for (const file of ['package/dist/index.js', 'package/dist/styles.css', 'package/dist/tailwind.css', 'package/dist/tokens.js',
    'package/dist/icons.js', 'package/dist/types/index.d.ts', 'package/dist/fonts/Inter-Regular.woff2', 'package/config/stylelint.mjs']) {
    assert(listing.includes(file), `package is missing ${file}`)
  }
  assert(!listing.some((file) => file.includes('.stories.') || file.startsWith('package/src/')), 'package must not ship stories or sources')
  console.log(`Packed ${listing.filter(Boolean).length} files.`)

  // 2. A fresh consumer app.
  const versions = { ...pkg.devDependencies }
  await writeFile(path.join(app, 'package.json'), JSON.stringify({
    name: 'ads-consumer', private: true, type: 'module',
    dependencies: { react: versions.react, 'react-dom': versions['react-dom'], [pkg.name]: `file:${tarball}` },
    devDependencies: {
      vite: versions.vite, '@vitejs/plugin-react': versions['@vitejs/plugin-react'], typescript: versions.typescript,
      '@types/react': versions['@types/react'], '@types/react-dom': versions['@types/react-dom'],
    },
  }, null, 2))
  run('npm', ['install', '--no-audit', '--no-fund', '--prefer-offline', '--loglevel=error'], app)
  await mkdir(path.join(app, 'src'))
  await writeFile(path.join(app, 'tsconfig.json'), JSON.stringify({
    compilerOptions: {
      target: 'es2022', module: 'esnext', moduleResolution: 'bundler', jsx: 'react-jsx', strict: true, noEmit: true,
      lib: ['ES2022', 'DOM'], noUncheckedSideEffectImports: true, types: [],
    },
    include: ['src'],
  }, null, 2))
  await writeFile(path.join(app, 'src', 'css.d.ts'), "declare module '*.css'\n")
  await writeFile(path.join(app, 'index.html'), '<!doctype html><html lang="en"><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>')
  await writeFile(path.join(app, 'vite.config.js'), "import react from '@vitejs/plugin-react'\nexport default { plugins: [react()] }\n")
  await writeFile(path.join(app, 'src', 'main.tsx'), `
import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { AdsProvider, Button, IconButton, Icon, LinkButton, ProviderAuthButton } from '${pkg.name}'
import type { ButtonProps, IconName } from '${pkg.name}'
import { spacingTokens } from '${pkg.name}/tokens'
import { iconCatalog } from '${pkg.name}/icons'
import '${pkg.name}/styles.css'

const arrow: IconName = 'arrow-right-s-line'
const submit: ButtonProps = { type: 'submit', fullWidth: true, children: 'Continue' }

function SignIn() {
  const [clicks, setClicks] = useState(0)
  return <form aria-label="Sign in" onSubmit={(event) => event.preventDefault()} style={{ display: 'grid', gap: 'var(--ads-spacing-12)', width: 320 }}>
    <Button {...submit} trailingIcon={<Icon name={arrow} size={20} />} />
    <ProviderAuthButton provider="google" fullWidth onClick={() => setClicks((n) => n + 1)}>Continue with Google</ProviderAuthButton>
    <ProviderAuthButton provider="apple" href="/auth/apple/start" fullWidth>Continue with Apple</ProviderAuthButton>
    <LinkButton href="/forgot-password">Forgot password?</LinkButton>
    <IconButton icon={<Icon name="file-copy-line" size={20} />} aria-label="Copy link" />
    <output data-testid="clicks">{clicks}</output>
    <output data-testid="data">{String(iconCatalog.length > 3000)}-{String(spacingTokens.length > 0)}</output>
  </form>
}

createRoot(document.getElementById('root')!).render(<StrictMode><AdsProvider><SignIn /></AdsProvider></StrictMode>)
`)
  // Removed props must not type-check.
  await writeFile(path.join(app, 'src', 'removed-props.tsx'), `
import { LinkButton, ProviderAuthButton } from '${pkg.name}'
// @ts-expect-error label was replaced by children
export const a = <LinkButton label="Old" href="/x" />
// @ts-expect-error onAction was replaced by onClick
export const b = <ProviderAuthButton provider="google" onAction={() => {}}>Continue with Google</ProviderAuthButton>
// @ts-expect-error loading applies to actions only
export const c = <LinkButton href="/x" loading>Read</LinkButton>
`)
  run(path.join(app, 'node_modules', '.bin', 'tsc'), ['-p', '.'], app)
  console.log('Strict TypeScript accepts the documented API and rejects removed props.')

  // 3. Production build: separate lazy icon chunk, fonts emitted as files.
  run(path.join(app, 'node_modules', '.bin', 'vite'), ['build', '--logLevel', 'error'], app)
  const assets = await readdir(path.join(app, 'dist', 'assets'))
  assert(assets.some((file) => file.endsWith('.woff2')), 'fonts must be emitted as files')
  const chunks = []
  for (const file of assets.filter((name) => name.endsWith('.js'))) {
    chunks.push({ file, code: await readFile(path.join(app, 'dist', 'assets', file), 'utf8') })
  }
  const main = chunks.find((chunk) => chunk.file.startsWith('index'))
  assert(main && !main.code.includes('<svg viewBox'), 'icon SVG data must not be in the main chunk')
  assert(chunks.some((chunk) => chunk !== main && chunk.code.includes('<svg viewBox')), 'icon data should be its own lazy chunk')
  console.log('Production build: icon data is a separate lazy chunk; fonts are emitted as files.')

  browser = await chromium.launch({ headless: true })
  async function checkPage(url, label) {
    const page = await browser.newPage()
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
    await page.goto(url)
    const button = page.getByRole('button', { name: 'Continue', exact: true })
    await button.waitFor()
    const style = await button.evaluate((node) => {
      const css = getComputedStyle(node)
      return { display: css.display, radius: css.borderTopLeftRadius, background: css.backgroundColor, width: node.getBoundingClientRect().width }
    })
    assert.equal(style.display, 'flex', `${label}: fullWidth Button should be flex`)
    assert.equal(style.width, 320, `${label}: fullWidth Button should fill the form`)
    assert.notEqual(style.radius, '0px', `${label}: token radius should apply`)
    assert.notEqual(style.background, 'rgba(0, 0, 0, 0)', `${label}: token background should apply`)
    await page.waitForFunction(() => [...document.querySelectorAll('.ads-icon')].every((icon) => getComputedStyle(icon).maskImage.startsWith('url(')))
    await page.evaluate(() => document.fonts.ready)
    assert(await page.evaluate(() => document.fonts.check('500 14px "ADS Inter"')), `${label}: Inter should load`)
    assert.equal(await page.getByRole('link', { name: 'Forgot password?' }).getAttribute('href'), '/forgot-password')
    assert.equal(await page.getByRole('link', { name: 'Continue with Apple' }).getAttribute('href'), '/auth/apple/start')
    await page.getByRole('button', { name: 'Continue with Google' }).click()
    assert.equal(await page.getByTestId('clicks').textContent(), '1')
    assert.equal(await page.getByTestId('data').textContent(), 'true-true')
    assert.deepEqual(errors, [], `${label}: no browser errors`)
    await page.close()
  }

  server = createServer(async (request, response) => {
    const pathname = new URL(request.url, 'http://localhost').pathname
    const file = path.join(app, 'dist', pathname === '/' ? 'index.html' : pathname)
    try {
      const data = await readFile(file)
      const type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png' }[path.extname(file)]
      response.writeHead(200, { 'Content-Type': type ?? 'application/octet-stream' }).end(data)
    } catch { response.writeHead(404).end() }
  })
  await new Promise((done) => server.listen(0, '127.0.0.1', done))
  await checkPage(`http://127.0.0.1:${server.address().port}/`, 'production')
  console.log('Production app renders styled components, fonts and icons without errors.')

  // 4. Dev server: dependency prebundling must not break the lazy icon chunk.
  dev = spawn(path.join(app, 'node_modules', '.bin', 'vite'), ['--port', '5199', '--host', '127.0.0.1'], { cwd: app, env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' } })
  const devUrl = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('vite dev did not start')), 60_000)
    dev.stdout.on('data', (chunk) => {
      const match = String(chunk).match(/http:\/\/127\.0\.0\.1:\d+\//)
      if (match) { clearTimeout(timer); resolve(match[0]) }
    })
    dev.on('exit', (code) => reject(new Error(`vite dev exited ${code}`)))
  })
  await checkPage(devUrl, 'dev')
  console.log('Vite dev server (prebundled dependency) renders the same result.')
} finally {
  dev?.kill()
  await browser?.close()
  if (server) await new Promise((done) => server.close(done))
  if (!keep) await rm(app, { recursive: true, force: true })
}
