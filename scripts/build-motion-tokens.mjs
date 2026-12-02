import { readFileSync, writeFileSync } from 'node:fs'

const source = JSON.parse(readFileSync(new URL('../tokens/motion.tokens.json', import.meta.url), 'utf8'))
const names = new Set()
const tokens = source.durations.map((duration) => {
  if (!/^[a-z]+(?:-[a-z]+)*$/.test(duration.key) || names.has(duration.key) ||
      !Number.isFinite(duration.milliseconds) || duration.milliseconds <= 0) {
    throw new Error(`Invalid motion duration: ${duration.name}`)
  }
  names.add(duration.key)
  return { ...duration, css: `--ads-motion-duration-${duration.key}`, value: `${duration.milliseconds}ms` }
})
if (!names.has(source.implementation.defaultSpeed) ||
    source.easing.value !== 'cubic-bezier(0, 0, 0.58, 1)' || source.implementation.delayMilliseconds !== 0) {
  throw new Error('Review the browser mapping before changing motion defaults.')
}
const header = 'Generated from tokens/motion.tokens.json. Run npm run tokens:build.'
const outputs = {
  'motion.css': `/* ${header} */
:root, [data-color-scope] {
${tokens.map((token) => `  ${token.css}: ${token.value};`).join('\n')}
  ${source.easing.css}: ${source.easing.value};
}
`,
  'motion.generated.ts': [
    `// ${header}`,
    `export const motionProvenance = ${JSON.stringify(source.figma, null, 2)} as const`,
    `export const motionDurations = ${JSON.stringify(tokens, null, 2)} as const`,
    `export const motionEasing = ${JSON.stringify(source.easing, null, 2)} as const`,
    `export const motionPattern = ${JSON.stringify(source.pattern, null, 2)} as const`,
    `export const motionImplementation = ${JSON.stringify(source.implementation, null, 2)} as const`,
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
console.log(`${check ? 'Verified' : 'Generated'} ${tokens.length} motion durations and the documented ease-out mapping.`)
