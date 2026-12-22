#!/usr/bin/env node
// Checks every folder in src/components against the conventions in AGENTS.md:
// required files, registration (index, README, agent docs, DECISIONS), story
// title and tags, MDX sections, prop JSDoc, devWarn contract and CSS prefixes.
// Runs in `npm run verify`. Usage: node scripts/check-components.mjs [Name...]
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const root = new URL('..', import.meta.url).pathname
const read = path => readFileSync(join(root, path), 'utf8')

export const statusTags = ['stable', 'beta']
export const categoryTags = ['actions', 'forms', 'layout', 'feedback']
export const mdxSections = ['Import', 'Use when', "Don't use when", 'Do / Don\'t', 'Props', 'Examples', 'Accessibility', 'Figma']

export const kebab = name => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()

function stripCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/url\((?:[^()"']|"[^"]*"|'[^']*')*\)/g, 'url()')
    .replace(/"[^"]*"|'[^']*'/g, '""')
}

// Root class per component. ProviderAuthButton shipped as .ads-provider-auth;
// renaming it would break products that target the class.
const rootClassOverrides = { ProviderAuthButton: 'ads-provider-auth' }

// Props declared in any `interface ...Props` of the file that lack a JSDoc block.
// Union components (LinkButton, ProviderAuthButton) split props across interfaces.
function propsWithoutDocs(source) {
  const missing = []
  for (const match of source.matchAll(/interface \w*Props\b[^{]*\{([\s\S]*?)\n\}/g)) {
    const lines = match[1].split('\n')
    for (let index = 0; index < lines.length; index++) {
      const prop = lines[index].match(/^ {2}(?:readonly )?['"]?([\w-]+)['"]?\??:/)
      // `name?: never` forbids a prop in one branch of a union; it declares nothing.
      if (!prop || /\?:\s*never\b/.test(lines[index])) continue
      let previous = index - 1
      while (previous >= 0 && lines[previous].trim() === '') previous--
      if (previous < 0 || !lines[previous].trim().endsWith('*/')) missing.push(prop[1])
    }
  }
  return missing
}

export function checkComponent(name) {
  const dir = `src/components/${name}`
  const problems = []
  const required = ['tsx', 'defaults.ts', 'contract.ts', 'css', 'stories.tsx', 'mdx'].map(ext => `${name}.${ext}`).concat('index.ts')
  for (const file of required) if (!existsSync(join(root, dir, file))) problems.push(`missing ${dir}/${file}`)
  if (problems.length) return problems

  const index = read('src/index.ts')
  if (!index.includes(`export * from './components/${name}'`)) problems.push(`src/index.ts does not export ./components/${name}`)
  if (!read('README.md').includes(`| \`${name}\``)) problems.push(`README Components table has no \`${name}\` row`)
  if (!read('scripts/build-agent-docs.mjs').includes(`['${name}', '${dir}/${name}.mdx'`)) problems.push(`componentPages in scripts/build-agent-docs.mjs does not list ${name}`)
  if (!new RegExp(`^## ${name}\\b`, 'm').test(read('DECISIONS.md'))) problems.push(`DECISIONS.md has no "## ${name}" section`)

  const stories = read(`${dir}/${name}.stories.tsx`)
  if (!stories.includes(`title: 'Components/${name}'`)) problems.push(`stories title is not 'Components/${name}'`)
  const tags = stories.match(/tags:\s*\[([^\]]*)\]/)?.[1] ?? ''
  if (!statusTags.some(tag => tags.includes(`'${tag}'`))) problems.push(`stories tags need a status: ${statusTags.join(' | ')}`)
  if (!categoryTags.some(tag => tags.includes(`'${tag}'`))) problems.push(`stories tags need a category: ${categoryTags.join(' | ')}`)
  if (!stories.includes("from '@joseebasanta/agentic-design-system'")) problems.push('stories must import components from @joseebasanta/agentic-design-system')
  if (new RegExp(`from '\\./${name}'`).test(stories)) problems.push(`stories import ./${name} directly; use the package name`)
  if (!/\bplay:/.test(stories)) problems.push('stories have no play test')

  const mdx = read(`${dir}/${name}.mdx`)
  if (!new RegExp(`^# ${name}\\b`, 'm').test(mdx)) problems.push(`MDX has no "# ${name}" title`)
  for (const section of mdxSections) {
    if (!mdx.includes(`\n## ${section}\n`)) problems.push(`MDX is missing the "## ${section}" section`)
  }

  const source = read(`${dir}/${name}.tsx`)
  if (!source.includes('@example')) problems.push(`${name}.tsx has no @example in its JSDoc`)
  if (!source.includes('devWarn(')) problems.push(`${name}.tsx does not report contract issues with devWarn`)
  if (!source.includes(`./${name}.contract'`)) problems.push(`${name}.tsx does not use ${name}.contract.ts`)
  if (!source.includes(`./${name}.defaults'`)) problems.push(`${name}.tsx does not use ${name}.defaults.ts`)
  if (!new RegExp(`export (?:interface|type) ${name}Props\\b`).test(source)) problems.push(`${name}.tsx does not export ${name}Props`)
  const undocumented = propsWithoutDocs(source)
  if (undocumented.length) problems.push(`props without JSDoc: ${undocumented.join(', ')}`)
  if (/\bthrow\b/.test(source)) problems.push(`${name}.tsx throws; usage mistakes must warn (devWarn)`)

  const contract = read(`${dir}/${name}.contract.ts`)
  if (!contract.includes(`export function get${name}Issues`)) problems.push(`${name}.contract.ts must export get${name}Issues`)

  const prefix = rootClassOverrides[name] ?? `ads-${kebab(name)}`
  const cssFiles = readdirSync(join(root, dir)).filter(file => file.endsWith('.css') && !file.endsWith('.stories.css'))
  for (const file of cssFiles) {
    const css = stripCss(read(`${dir}/${file}`))
    const selectors = css.split('{').slice(0, -1).map(chunk => chunk.split('}').pop().trim()).filter(selector => !selector.startsWith('@'))
    const classes = new Set(selectors.flatMap(selector => [...selector.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map(m => m[1])))
    const foreign = [...classes].filter(cls => !cls.startsWith('ads-'))
    if (foreign.length) problems.push(`${file}: classes without the ads- prefix: ${foreign.join(', ')}`)
    if (file === `${name}.css` && !classes.has(prefix)) problems.push(`${file} does not define .${prefix}`)
  }
  return problems
}

export function componentNames() {
  return readdirSync(join(root, 'src/components'))
    .filter(entry => statSync(join(root, 'src/components', entry)).isDirectory())
    .sort()
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const names = process.argv.length > 2 ? process.argv.slice(2) : componentNames()
  let failed = 0
  for (const name of names) {
    const problems = checkComponent(name)
    if (problems.length) {
      failed++
      console.error(`✗ ${name}`)
      for (const problem of problems) console.error(`  - ${problem}`)
    } else {
      console.log(`✓ ${name}`)
    }
  }
  if (failed) {
    console.error(`\n${failed} component(s) do not follow AGENTS.md. See "Component folder" there.`)
    process.exit(1)
  }
}
