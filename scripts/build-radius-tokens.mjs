import { readFileSync, writeFileSync } from 'node:fs'

const source = JSON.parse(readFileSync(new URL('../tokens/radius.tokens.json', import.meta.url), 'utf8'))
const { collection } = source.figma
const byId = new Map(source.tokens.map((token) => [token.id, token]))
const names = new Set()
if (byId.size !== source.tokens.length) throw new Error('Duplicate radius variable IDs')
const cssName = (name) => '--ads-' + name

function resolve(token, mode, seen = new Set()) {
  if (!token || seen.has(token.id)) throw new Error('Unknown or cyclic radius alias')
  const value = token.values[mode]
  if (value?.type === 'VARIABLE_ALIAS') return resolve(byId.get(value.id), mode, new Set([...seen, token.id]))
  if (!Number.isFinite(value) || value < 0) throw new Error(`Invalid radius value in ${token.name}`)
  return value
}

const tokens = source.tokens.map((token) => {
  if (!/^radius-(\d+|full)$/.test(token.name) || names.has(token.name) || token.type !== 'FLOAT') {
    throw new Error(`Invalid or duplicate radius token: ${token.name}`)
  }
  names.add(token.name)
  const resolved = Object.fromEntries(collection.modes.map((mode) => [mode.modeId, resolve(token, mode.modeId)]))
  const value = token.values[collection.defaultModeId]
  return {
    ...token, css: cssName(token.name), resolved,
    value: value?.type === 'VARIABLE_ALIAS' ? `var(${cssName(byId.get(value.id).name)})` : `${value}px`,
  }
})
// This collection currently has one mode. A future new mode needs an explicit product selector.
if (collection.modes.length !== 1) throw new Error('Define the radius mode selector before adding another mode')

const keys = ['topLeft', 'topRight', 'bottomRight', 'bottomLeft']
function specimen(sample) {
  if (![sample.width, sample.height].every((value) => Number.isFinite(value) && value > 0) || sample.smoothing !== 0) {
    throw new Error(`Review unsupported radius geometry: ${sample.id}`)
  }
  const corners = Object.fromEntries(keys.map((key) => {
    const corner = sample.corners[key]
    const variable = corner.variable
    if (variable && variable.type !== 'VARIABLE_ALIAS') throw new Error('Unsupported corner binding')
    const token = variable ? tokens.find((entry) => entry.id === variable.id) :
      tokens.find((entry) => entry.resolved[collection.defaultModeId] === corner.value)
    if (!token || token.resolved[collection.defaultModeId] !== corner.value) {
      throw new Error(`Corner value differs from its radius reference: ${sample.id}/${key}`)
    }
    return [key, { ...corner, token: token.name, css: token.css, binding: variable ? 'figma-variable' : 'matched-literal' }]
  }))
  return { ...sample, corners }
}
const header = 'Generated from tokens/radius.tokens.json. Run npm run tokens:build.'
const outputs = {
  'radius.css': `/* ${header} */
:root, [data-color-scope] {
${tokens.map((token) => `  ${token.css}: ${token.value};`).join('\n')}
}
`,
  'radius.tailwind.css': `/* ${header} */
@theme inline {
${tokens.map((token) => `  --radius-ads-${token.name.slice('radius-'.length)}: var(${token.css});`).join('\n')}
}
`,
  'radius.generated.ts': [
    `// ${header}`,
    `export const radiusProvenance = ${JSON.stringify(source.figma, null, 2)} as const`,
    `export const radiusTokens = ${JSON.stringify(tokens, null, 2)} as const`,
    `export const radiusOverview = ${JSON.stringify(source.overview.map(specimen), null, 2)} as const`,
    `export const radiusCornerExamples = ${JSON.stringify(source.corners.map(specimen), null, 2)} as const`,
    `export const radiusAssignments = ${JSON.stringify(source.assignments.map(specimen), null, 2)} as const`,
    '',
  ].join('\n'),
}
const check = process.argv.includes('--check')
for (const [file, content] of Object.entries(outputs)) {
  const url = new URL('../src/tokens/' + file, import.meta.url)
  if (check) {
    if (readFileSync(url, 'utf8') !== content) throw new Error(`${file} is stale. Run npm run tokens:build.`)
  } else writeFileSync(url, content)
}
console.log(`${check ? 'Verified' : 'Generated'} ${tokens.length} radius variables, ${source.corners.length} corner examples and ${source.assignments.length} component assignments.`)
