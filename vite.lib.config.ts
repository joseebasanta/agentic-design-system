// Library build: `npm run build:lib` writes an installable package to dist/.
//   dist/index.js        ESM components (React is a peer dependency)
//   dist/tokens.js       token data and helpers
//   dist/styles.css      tokens, fonts, type roles and every component style
//   dist/tailwind.css    optional Tailwind @theme mappings for the tokens
//   dist/types/          TypeScript declarations (npm run build:types)
// Icon SVGs become one lazily loaded chunk instead of 3,000 separate assets.
import { copyFile, readFile, readdir, writeFile, mkdir } from 'node:fs/promises'
import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import type { Plugin } from 'vite'

const root = import.meta.dirname
const src = (...parts: string[]) => path.join(root, 'src', ...parts)

function iconData(): Plugin {
  const id = 'virtual:ads-icon-data'
  return {
    name: 'ads-icon-data',
    resolveId: (source) => (source === id ? `\0${id}` : undefined),
    async load(resolved) {
      if (resolved !== `\0${id}`) return
      const dir = src('icons', 'svg')
      const icons: Record<string, string> = {}
      for (const file of (await readdir(dir)).sort()) {
        if (!file.endsWith('.svg')) continue
        const svg = (await readFile(path.join(dir, file), 'utf8')).trim()
        icons[file.slice(0, -4)] = svg
      }
      // Raw markup keeps the chunk small; the resolver builds data URLs on demand.
      return `export default ${JSON.stringify(icons)}`
    },
  }
}

// Swap Icon's per-file URL resolver for the lazy data chunk.
function libraryIconResolver(): Plugin {
  return {
    name: 'ads-library-icon-resolver',
    enforce: 'pre',
    resolveId(source, importer) {
      if (source === './assets' && importer === src('icons', 'Icon.tsx')) return src('icons', 'assets.lib.ts')
    },
  }
}

// Fonts ship as files next to styles.css instead of base64 inside it.
const fontSheets = [
  { css: src('fonts', 'typography.css') },
  { css: src('components', 'ProviderAuthButton', 'fonts', 'GoogleSans.css') },
]
function fontFiles(): Plugin {
  return {
    name: 'ads-font-files',
    enforce: 'pre',
    transform(code, id) {
      if (!id.split('?')[0].endsWith('.css')) return
      const stripped = code.replace(/@import\s+['"]\.\/fonts\/(typography|GoogleSans)\.css['"];?\n?/g, '')
      if (stripped !== code) return { code: stripped, map: null }
    },
    async closeBundle() {
      const out = path.join(root, 'dist')
      await mkdir(path.join(out, 'fonts'), { recursive: true })
      let faces = ''
      for (const sheet of fontSheets) {
        const dir = path.dirname(sheet.css)
        const css = await readFile(sheet.css, 'utf8')
        faces += css.replace(/url\((['"]?)\.\/([^'")]+)\1\)/g, (_, _quote, file: string) => `url('./fonts/${path.basename(file)}')`) + '\n'
        for (const match of css.matchAll(/url\((['"]?)\.\/([^'")]+)\1\)/g)) {
          await copyFile(path.join(dir, match[2]), path.join(out, 'fonts', path.basename(match[2])))
        }
        for (const license of (await readdir(dir, { recursive: true })).filter((file) => file.endsWith('OFL.txt'))) {
          const name = path.basename(path.dirname(path.join(dir, license))) + '-OFL.txt'
          await copyFile(path.join(dir, license), path.join(out, 'fonts', name))
        }
      }
      const styles = path.join(out, 'styles.css')
      await writeFile(styles, faces + (await readFile(styles, 'utf8')))
    },
  }
}

function tailwindTheme(): Plugin {
  return {
    name: 'ads-tailwind-theme',
    async closeBundle() {
      const files = (await readdir(src('tokens'))).filter((file) => file.endsWith('.tailwind.css')).sort()
      const parts = await Promise.all(files.map((file) => readFile(src('tokens', file), 'utf8')))
      await mkdir(path.join(root, 'dist'), { recursive: true })
      await writeFile(path.join(root, 'dist', 'tailwind.css'),
        `/* Tailwind v4 theme mappings for --ads-* tokens. Import after tailwindcss and styles.css. */\n${parts.join('\n')}`)
    },
  }
}

export default defineConfig({
  plugins: [react(), libraryIconResolver(), iconData(), fontFiles(), tailwindTheme()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    copyPublicDir: false,
    sourcemap: true,
    target: 'es2022',
    cssCodeSplit: false,
    lib: {
      entry: { index: src('lib.ts'), tokens: src('tokens', 'index.ts'), icons: src('icons', 'catalog.ts') },
      formats: ['es'],
      cssFileName: 'styles',
    },
    rollupOptions: {
      external: [/^react($|\/)/, /^react-dom($|\/)/],
      output: {
        chunkFileNames: 'chunks/[name]-[hash].js',
        assetFileNames: (asset) => (asset.names.includes('styles.css') ? 'styles.css' : 'assets/[name]-[hash][extname]'),
      },
    },
  },
})
