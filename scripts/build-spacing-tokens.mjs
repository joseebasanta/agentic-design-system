import { readFileSync, writeFileSync } from 'node:fs'

const source = JSON.parse(readFileSync(new URL('../tokens/spacing.tokens.json', import.meta.url), 'utf8'))
const { collection } = source.figma
if (collection.modes.length !== 1 || collection.modes[0].modeId !== collection.defaultModeId) {
  throw new Error('Define the spacing mode selector before changing collection modes')
}
const ids = new Set()
const names = new Set()
const tokens = source.tokens.map((token) => {
  const pixels = token.values[collection.defaultModeId]
  if (!/^spacing-\d+$/.test(token.name) || names.has(token.name) || ids.has(token.id) ||
      token.type !== 'FLOAT' || !Number.isFinite(pixels) || pixels < 0) {
    throw new Error(`Invalid or duplicate spacing variable: ${token.name}`)
  }
  names.add(token.name)
  ids.add(token.id)
  return { ...token, css: `--ads-${token.name}`, pixels, value: `${pixels}px` }
})
if (!tokens.length) throw new Error('Spacing collection is empty')

const header = 'Generated from tokens/spacing.tokens.json. Run npm run tokens:build.'
const outputs = {
  'spacing.css': `/* ${header} */\n:root, [data-color-scope] {\n${tokens.map((token) => `  ${token.css}: ${token.value};`).join('\n')}\n}\n`,
  'spacing.tailwind.css': `/* ${header} */\n@theme inline {\n${tokens.map((token) => `  --spacing-ads-${token.name.slice('spacing-'.length)}: var(${token.css});`).join('\n')}\n}\n`,
  'spacing.generated.ts': `// ${header}\nexport const spacingProvenance = ${JSON.stringify(source.figma, null, 2)} as const\nexport const spacingTokens = ${JSON.stringify(tokens, null, 2)} as const\n`,
}
const check = process.argv.includes('--check')
for (const [file, content] of Object.entries(outputs)) {
  const url = new URL('../src/tokens/' + file, import.meta.url)
  if (check) {
    if (readFileSync(url, 'utf8') !== content) throw new Error(`${file} is stale. Run npm run tokens:build.`)
  } else writeFileSync(url, content)
}
console.log(`${check ? 'Verified' : 'Generated'} ${tokens.length} spacing variables.`)
