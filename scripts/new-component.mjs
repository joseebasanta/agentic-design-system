#!/usr/bin/env node
// Scaffolds a component that follows AGENTS.md and registers it everywhere.
//
//   node scripts/new-component.mjs <Name> --category <actions|forms|layout|feedback> [--figma <node-id>]
//
// Creates src/components/<Name>/ (component, defaults, contract, CSS, stories,
// MDX, index), exports it from src/index.ts, and adds it to the README table,
// componentPages in scripts/build-agent-docs.mjs and DECISIONS.md, and with
// --figma adds the node to figma/components.snapshot.json. Every TODO
// it writes is a place to fill in from Figma. Run `npm run check:components`
// and `npm test -- src/components/<Name>` afterwards.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { categoryTags, checkComponent, kebab } from './check-components.mjs'

const root = new URL('..', import.meta.url).pathname
const args = process.argv.slice(2)
const option = flag => { const at = args.indexOf(flag); return at === -1 ? undefined : args[at + 1] }
const name = args.find((arg, index) => !arg.startsWith('--') && !args[index - 1]?.startsWith('--'))
const category = option('--category')
const figmaNode = option('--figma')?.replace('-', ':')

function fail(message) {
  console.error(message)
  console.error('Usage: node scripts/new-component.mjs <Name> --category <actions|forms|layout|feedback> [--figma <node-id>]')
  process.exit(1)
}
if (!name || !/^[A-Z][A-Za-z0-9]+$/.test(name)) fail('Give the component name in PascalCase, such as Switch or RadioGroup.')
if (!categoryTags.includes(category)) fail(`--category must be one of: ${categoryTags.join(', ')}.`)
const dir = join(root, 'src/components', name)
if (existsSync(dir)) fail(`src/components/${name} already exists.`)

const cls = `ads-${kebab(name)}`
const camel = name[0].toLowerCase() + name.slice(1)
const storyId = `components-${name.toLowerCase()}`
const figmaUrl = figmaNode
  ? `https://www.figma.com/design/jc3iyvFl45ESgrCMzprckl/Agentic-Design-System--1.1-?node-id=${figmaNode.replace(':', '-')}`
  : 'TODO: Figma link'

const files = {
  [`${name}.tsx`]: `import type { ComponentPropsWithRef, ReactNode } from 'react'
import { cx, devWarn } from '../../internal/devWarn'
import { ${camel}Defaults } from './${name}.defaults'
import { get${name}Issues } from './${name}.contract'
import './${name}.css'

export type ${name}Size = 'medium' | 'small'

export interface ${name}Props extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /**
   * TODO: describe the content. Labels are children; form controls take \`label\`
   * (docs/api-conventions.md).
   */
  children?: ReactNode
  /**
   * Height and text size, matching Figma Size.
   * @default 'medium'
   */
  size?: ${name}Size
}

/**
 * TODO: one sentence on what ${name} is for, as an agent would choose it.
 * @example
 * \`\`\`tsx
 * import { ${name} } from '@joseebasanta/agentic-design-system'
 *
 * <${name}>TODO</${name}>
 * \`\`\`
 */
export function ${name}(props: ${name}Props) {
  const { children, size = ${camel}Defaults.size, className, ...attributes } = props
  devWarn('${name}', get${name}Issues(props))
  return (
    <div {...attributes} className={cx('${cls}', \`${cls}--\${size}\`, className)}>
      {children}
    </div>
  )
}
`,
  [`${name}.defaults.ts`]: `/** Runtime defaults shared with the Storybook Default column. */
export const ${camel}Defaults = {
  size: 'medium',
} as const
`,
  [`${name}.contract.ts`]: `/** Usage problems TypeScript cannot catch. Reported with devWarn; never thrown. */
export function get${name}Issues(props: { children?: unknown }) {
  const issues: string[] = []
  if (props.children === undefined || props.children === null || props.children === '') {
    issues.push('needs children. TODO: say what to pass instead, with an example.')
  }
  return issues
}
`,
  [`${name}.css`]: `/* Tokens only (var(--ads-*)); text styles come from ads-type-* classes. */
.${cls} {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  gap: var(--ads-spacing-8);
  padding-block: var(--ads-spacing-8);
  padding-inline: var(--ads-spacing-12);
  border-radius: var(--ads-radius-8);
  color: var(--ads-color-text-strong-950);
  background: var(--ads-color-bg-white-0);
}

.${cls}--small {
  padding-block: var(--ads-spacing-6);
  padding-inline: var(--ads-spacing-10);
}
`,
  [`${name}.stories.tsx`]: `import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { ${name} } from '@joseebasanta/agentic-design-system'
import type { ${name}Props } from '@joseebasanta/agentic-design-system'
import { ${camel}Defaults } from './${name}.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import './${name}.stories.css'

const defaultTables = argTableFromDefaults(${camel}Defaults)

const meta = {
  title: 'Components/${name}',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', '${category}'],
  component: ${name},
  parameters: { layout: 'padded' },
  args: { children: '${name}', size: ${camel}Defaults.size },
  argTypes: {
    size: { control: 'inline-radio', options: ['medium', 'small'], table: defaultTables.size },
  },
} satisfies Meta<${name}Props>
export default meta
type Story = StoryObj<${name}Props>

/** Try every prop. TODO: say what the defaults are. */
export const Playground: Story = { tags: ['!manifest'] }

const gallery = { layout: 'padded', controls: { disable: true } }

/** TODO: when to use this, and why. Agents may read only the first 90 characters. */
export const MainUse: Story = {
  name: 'TODO: a real use, such as Save a form',
  parameters: gallery,
  render: () => <${name}>TODO</${name}>,
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

export const Sizes: Story = {
  name: 'Figma Matrix · sizes',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="${kebab(name)}-story-row">
    <${name} size="medium">Medium</${name}>
    <${name} size="small">Small</${name}>
  </div>,
  play: async ({ canvas }: StoryContext<${name}Props>) => {
    // TODO: assert the Figma dimensions and the accessible role and name.
    await expect(canvas.getByText('Medium')).toBeVisible()
    await expect(canvas.getByText('Small')).toBeVisible()
  },
}
`,
  [`${name}.stories.css`]: `.${kebab(name)}-story-row { display: flex; flex-wrap: wrap; gap: 16px; align-items: center; }
`,
  [`${name}.mdx`]: `import { Canvas, Controls, Description, Meta } from '@storybook/addon-docs/blocks'
import * as ${name}Stories from './${name}.stories'

<Meta of={${name}Stories} name="Docs" />

# ${name}

TODO: one sentence on what ${name} is for. llms.txt uses this paragraph as the summary.

## Import

\`\`\`tsx
import { ${name} } from '@joseebasanta/agentic-design-system'
import '@joseebasanta/agentic-design-system/styles.css' // once, at the app root
\`\`\`

## Use when

- TODO

## Don't use when

| Situation | Use instead |
| --- | --- |
| TODO | TODO |

## Do / Don't

\`\`\`tsx
// Do
<${name}>TODO</${name}>

// Don't: TODO
\`\`\`

## Props

<Canvas of={${name}Stories.Playground} />
<Controls of={${name}Stories.Playground} />

## Examples

### TODO: a real use

<Description of={${name}Stories.MainUse} />
<Canvas of={${name}Stories.MainUse} />

## Accessibility

- TODO: role, accessible name, keyboard behavior and contrast.

## Figma

Source: **TODO [1.1]** · [component](${figmaUrl})

| Figma property | Code |
| --- | --- |
| Size = Medium / Small | \`size\` = \`medium\` / \`small\` |

Differences from Figma (reasons in \`DECISIONS.md\`): none yet.
`,
  'index.ts': `export { ${name} } from './${name}'
export type { ${name}Props, ${name}Size } from './${name}'
`,
}

mkdirSync(dir, { recursive: true })
for (const [file, content] of Object.entries(files)) writeFileSync(join(dir, file), content)

function edit(path, transform) {
  const full = join(root, path)
  const before = readFileSync(full, 'utf8')
  const after = transform(before)
  if (after === before) fail(`Could not register ${name} in ${path}; add it by hand.`)
  writeFileSync(full, after)
}

edit('src/index.ts', source => {
  const lines = source.split('\n')
  const last = lines.findLastIndex(line => line.startsWith("export * from './components/"))
  lines.splice(last + 1, 0, `export * from './components/${name}'`)
  return lines.join('\n')
})
edit('scripts/build-agent-docs.mjs', source => source.replace(
  /(const componentPages = \[[\s\S]*?)\n\]/,
  `$1\n  ['${name}', 'src/components/${name}/${name}.mdx', '${storyId}'],\n]`,
))
edit('README.md', source => {
  const lines = source.split('\n')
  const header = lines.findIndex(line => line.startsWith('| Component | Use for |'))
  let last = header + 1
  while (lines[last + 1]?.startsWith('| `')) last++
  lines.splice(last + 1, 0, `| \`${name}\` | TODO | **Components → ${name}** |`)
  return lines.join('\n')
})
if (figmaNode) {
  edit('figma/components.snapshot.json', source => {
    const snapshot = JSON.parse(source)
    snapshot.components[name] = { node: figmaNode, name: 'TODO', properties: {} }
    return `${JSON.stringify(snapshot, null, 2)}\n`
  })
}
edit('DECISIONS.md', source => `${source.trimEnd()}\n\n## ${name} (Figma: TODO [1.1])\n\nTODO: record each difference from Figma and why.\n`)

const problems = checkComponent(name)
console.log(`Created src/components/${name}/ and registered it in src/index.ts, README.md,`)
console.log('scripts/build-agent-docs.mjs and DECISIONS.md.')
if (problems.length) {
  console.error('The scaffold does not pass check-components:')
  for (const problem of problems) console.error(`  - ${problem}`)
  process.exit(1)
}
if (figmaNode) console.log(`Added node ${figmaNode} to figma/components.snapshot.json; record its properties with FIGMA_TOKEN=… npm run figma:drift -- --update.`)
console.log(`\nNext: fill in every TODO from Figma${figmaNode ? ` (node ${figmaNode})` : ''}, then run`)
console.log(`  npm test -- src/components/${name}`)
console.log('  npm run verify')
