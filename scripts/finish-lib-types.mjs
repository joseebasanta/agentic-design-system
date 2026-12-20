// After `tsc -p tsconfig.lib.json`: drop CSS side-effect imports from the
// emitted declarations so consumers with noUncheckedSideEffectImports compile.
import { readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const dir = new URL('../dist/types/', import.meta.url).pathname
let changed = 0
for (const file of await readdir(dir, { recursive: true })) {
  if (!file.endsWith('.d.ts')) continue
  const full = path.join(dir, file)
  const source = await readFile(full, 'utf8')
  const next = source.replace(/^import ['"][^'"]+\.css['"];\n/gm, '')
  if (next !== source) { await writeFile(full, next); changed++ }
}
console.log(`Removed CSS imports from ${changed} declaration files.`)
