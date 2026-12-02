import { readFileSync, writeFileSync } from 'node:fs'

const read = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const source = read('../tokens/shadows.tokens.json')
const colors = read('../tokens/colors.tokens.json')
const extension = 'design.agentic.figma'
const colorVariables = new Map()

function collectColors(group, path = []) {
  for (const [name, entry] of Object.entries(group)) {
    if (name.startsWith('$')) continue
    const segments = [...path, name]
    if (!Object.hasOwn(entry, '$value')) {
      collectColors(entry, segments)
      continue
    }
    const suffix = segments.slice(segments[0] === 'reference' ? 0 : 1).join('-')
    colorVariables.set(entry.$extensions[extension].id, {
      key: segments.join('.'),
      css: '--ads-color-' + suffix.toLowerCase().replaceAll(/[^a-z0-9]+/g, '-'),
    })
  }
}
collectColors(colors)

const names = new Set()
const ids = new Set()
const tokens = source.styles.map((style) => {
  if (names.has(style.css) || ids.has(style.id) || !/^--ads-shadow-[a-z0-9-]+$/.test(style.css)) {
    throw new Error(`Duplicate or invalid shadow: ${style.name}`)
  }
  names.add(style.css)
  ids.add(style.id)
  const effects = style.effects.map((effect) => {
    const { type, color, offset, radius, spread, blendMode, boundVariables } = effect
    if (!['DROP_SHADOW', 'INNER_SHADOW'].includes(type) || blendMode !== 'NORMAL' ||
        ![offset.x, offset.y, radius, spread].every(Number.isFinite) || radius < 0 ||
        !['r', 'g', 'b', 'a'].every((key) => Number.isFinite(color[key]) && color[key] >= 0 && color[key] <= 1) ||
        Object.keys(boundVariables).some((field) => field !== 'color')) {
      throw new Error(`Unsupported effect in ${style.name}`)
    }
    const reference = boundVariables.color
    const token = reference && colorVariables.get(reference.id)
    if (reference && !token) throw new Error(`Unknown shadow color: ${reference.id}`)
    return { ...effect, colorToken: token?.key ?? null }
  })
  // Figma's effect array paints bottom-to-top. CSS paints its first shadow on top.
  const value = effects.filter((effect) => effect.visible).toReversed().map((effect) => {
    const { offset, radius, spread, color, boundVariables } = effect
    const variable = boundVariables.color && colorVariables.get(boundVariables.color.id)
    const paint = variable ? `var(${variable.css})` : `color(srgb ${color.r} ${color.g} ${color.b} / ${color.a})`
    return `${effect.type === 'INNER_SHADOW' ? 'inset ' : ''}${offset.x}px ${offset.y}px ${radius}px ${spread}px ${paint}`
  }).join(', ') || 'none'
  return { ...style, effects, value }
})

const header = 'Generated from tokens/shadows.tokens.json. Run npm run tokens:build.'
const outputs = {
  'shadows.css': `/* ${header} */
:root, [data-color-scope] {
${tokens.map((token) => `  ${token.css}: ${token.value};`).join('\n')}
}
`,
  'shadows.tailwind.css': `/* ${header} */
@theme inline {
${tokens.map((token) => `  --shadow-ads-${token.css.slice('--ads-shadow-'.length)}: var(${token.css});`).join('\n')}
}
`,
  'shadows.generated.ts': [
    `// ${header}`,
    `export const shadowProvenance = ${JSON.stringify({ ...source.figma, discrepancies: source.discrepancies }, null, 2)} as const`,
    `export const shadowTokens = ${JSON.stringify(tokens, null, 2)} as const`,
    '',
  ].join('\n'),
}
const check = process.argv.includes('--check')
for (const [file, contents] of Object.entries(outputs)) {
  const url = new URL('../src/tokens/' + file, import.meta.url)
  if (check) {
    if (readFileSync(url, 'utf8') !== contents) throw new Error(`${file} is stale. Run npm run tokens:build.`)
  } else writeFileSync(url, contents)
}
console.log(`${check ? 'Verified' : 'Generated'} ${tokens.length} shadow styles with ${tokens.reduce((sum, token) => sum + token.effects.length, 0)} layers.`)
