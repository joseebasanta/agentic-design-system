import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, userEvent, waitFor } from 'storybook/test'
import { Button, ScrollArea } from '@joseebasanta/agentic-design-system'
import type { ScrollAreaProps } from '@joseebasanta/agentic-design-system'
import { scrollAreaDefaults } from './ScrollArea.defaults'
import { getScrollAreaIssues } from './ScrollArea.contract'
import { argTableFromDefaults } from '../../storybook/argTable'
import { AgentLog, TeamMembers, UsageTable } from './examples'
import './ScrollArea.stories.css'

const defaultTables = argTableFromDefaults(scrollAreaDefaults)
const sizes = ['medium', 'small', 'x-small'] as const
const visualStyles = ['stroke', 'lighter'] as const

const meta = {
  title: 'Components/ScrollArea',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'layout'],
  component: ScrollArea,
  parameters: { layout: 'padded' },
  args: { 'aria-label': 'Release notes', maxHeight: 240, size: scrollAreaDefaults.size, visualStyle: scrollAreaDefaults.visualStyle },
  argTypes: {
    children: { control: false },
    maxHeight: { control: 'number' },
    size: { control: 'inline-radio', options: sizes, table: defaultTables.size },
    visualStyle: { control: 'inline-radio', options: visualStyles, table: defaultTables.visualStyle },
  },
} satisfies Meta<ScrollAreaProps>
export default meta
type Story = StoryObj<ScrollAreaProps>

const gallery = { layout: 'padded', controls: { disable: true } }

const Notes = ({ count = 8 }: { count?: number }) => <div className="scroll-area-story-notes ads-type-paragraph-sm">
  {Array.from({ length: count }, (_, index) => <p key={index}>{`Version 1.${count - index}: faster search, and fixes in the calendar.`}</p>)}
</div>

const members = [
  ['James Brown', 'james@example.com'], ['Sophia Williams', 'sophia@example.com'], ['Arthur Taylor', 'arthur@example.com'],
  ['Emma Wright', 'emma@example.com'], ['Matthew Johnson', 'matthew@example.com'], ['Laura Perez', 'laura@example.com'],
  ['Wei Chen', 'wei@example.com'], ['Nuray Aksoy', 'nuray@example.com'],
].map(([name, email]) => ({ name, email }))

const logLines = [
  '09:41:02 Started: update the pricing page', '09:41:03 Read src/pages/pricing.tsx',
  '09:41:05 Read src/components/PlanCard.tsx', '09:41:09 Found 3 places with the old price',
  '09:41:14 Edited src/pages/pricing.tsx (2 changes: monthly price, yearly price, and the note below the table)',
  '09:41:18 Edited src/components/PlanCard.tsx', '09:41:20 Ran npm run typecheck', '09:41:33 Type check passed',
  '09:41:34 Ran npm test', '09:42:10 1 test failed: PlanCard shows the yearly price', '09:42:16 Edited PlanCard.test.tsx',
  '09:42:18 Ran npm test', '09:42:51 48 tests passed', '09:42:55 Finished in 1 min 53 s',
]

const usage = [
  { model: 'Support assistant', requests: '18,204', input: '42.1 M', output: '6.8 M', errors: '0.2%', cost: '$318.40' },
  { model: 'Search summaries', requests: '9,310', input: '12.7 M', output: '1.9 M', errors: '0.1%', cost: '$74.15' },
  { model: 'Invoice reader', requests: '2,046', input: '8.3 M', output: '0.6 M', errors: '1.4%', cost: '$51.90' },
]

/** Try each size and style. The scrollbar disappears when `maxHeight` is higher than the content. */
export const Playground: Story = {
  tags: ['!manifest'],
  render: args => <div className="scroll-area-story-card"><ScrollArea {...args}><Notes /></ScrollArea></div>,
}

/**
 * Put a long list in a card without making the card long: the title stays, and the people scroll.
 * `aria-labelledby` points to the title. Copy `examples/TeamMembers.tsx`: it is an example, not a
 * package export.
 */
export const ListInACard: Story = {
  name: 'Scroll a list in a card',
  parameters: gallery,
  render: () => <TeamMembers members={members} />,
  play: async ({ canvas }: StoryContext<ScrollAreaProps>) => {
    const area = await canvas.findByRole('region', { name: 'Team members' })
    await expect(area).toHaveAttribute('tabindex', '0')
    await expect(area.clientHeight).toBe(280)
    await expect(area.scrollWidth).toBe(area.clientWidth)
    await userEvent.tab()
    await expect(area).toHaveFocus()
    await expect(getComputedStyle(area).outlineStyle).toBe('solid')
    // The scrollbar gets dark while someone can scroll with the keyboard.
    const color = (name: string) => getComputedStyle(area).getPropertyValue(name)
    await expect(color('--ads-scroll-area-thumb')).toBe(color('--ads-color-icon-sub-600'))
  },
}

/**
 * Use `lighter` where people must notice that there is more, such as a log. It scrolls in both
 * directions, and follows new lines until someone scrolls up to read. Copy
 * `examples/AgentLog.tsx`: it is an example, not a package export.
 */
export const Log: Story = {
  name: 'Follow the log of an agent',
  parameters: gallery,
  render: function LogStory() {
    const [count, setCount] = useState(12)
    return <div className="scroll-area-story-log">
      <AgentLog lines={logLines.slice(0, count)} />
      <Button size="x-small" visualStyle="stroke" appearance="neutral" disabled={count === logLines.length}
        onClick={() => setCount(count + 1)}>Add a line</Button>
    </div>
  },
  play: async ({ canvas, step }: StoryContext<ScrollAreaProps>) => {
    const area = await canvas.findByRole('region', { name: 'Agent log' })
    const add = canvas.getByRole('button', { name: 'Add a line' })
    const rest = () => Math.round(area.scrollHeight - area.clientHeight - area.scrollTop)
    await step('It shows the last line, and follows a new one', async () => {
      await expect(rest()).toBe(0)
      await userEvent.click(add)
      await expect(canvas.getByText(/48 tests passed/)).toBeVisible()
      await expect(rest()).toBe(0)
    })
    await step('It stays where someone reads', async () => {
      area.scrollTop = 20
      await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))
      await userEvent.click(add)
      await expect(area.scrollTop).toBe(20)
      area.scrollTop = area.scrollHeight
    })
  },
}

/**
 * Put a wide table in it, so the table moves sideways on a phone and the page does not. Without
 * `maxHeight` it is as high as its content. Copy `examples/UsageTable.tsx`: it is an example, not a
 * package export.
 */
export const WideTable: Story = {
  name: 'Keep a wide table on a phone',
  parameters: gallery,
  render: () => <div className="scroll-area-story-phone"><UsageTable rows={usage} /></div>,
  play: async ({ canvas }: StoryContext<ScrollAreaProps>) => {
    const area = await canvas.findByRole('region', { name: 'Usage by model' })
    await expect(area.scrollWidth).toBeGreaterThan(area.clientWidth)
    await expect(area.scrollHeight).toBe(area.clientHeight)
    await expect(area.parentElement!.getBoundingClientRect().width).toBe(360)
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

/** The six variants of Scroll [1.1], in Figma's order. The visual tests measure them, because other tests hide scrollbars. */
export const Matrix: Story = {
  name: 'Figma Matrix · styles and sizes',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="scroll-area-story-row">{visualStyles.flatMap(visualStyle => sizes.map(size =>
    <ScrollArea key={visualStyle + size} aria-label={`${visualStyle} ${size}`} visualStyle={visualStyle} size={size}
      className="scroll-area-story-figma"><div className="scroll-area-story-tall" /></ScrollArea>))}</div>,
}

export const Directions: Story = {
  name: 'Both directions, and right to left',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="scroll-area-story-row">
    {(['ltr', 'rtl'] as const).map(dir => <div key={dir} dir={dir} className="scroll-area-story-card scroll-area-story-small">
      <ScrollArea aria-label={dir} maxHeight={160} visualStyle="lighter"><div className="scroll-area-story-wide"><Notes /></div></ScrollArea>
    </div>)}
  </div>,
}

export const ThemeSurfaces: Story = {
  name: 'Every theme',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="scroll-area-story-row">{(['light', 'dark'] as const).map(mode =>
    <div key={mode} data-color-scope="" data-color-mode={mode} data-color-brand="blue" data-color-neutral="gray" className="scroll-area-story-theme">
      {visualStyles.map(visualStyle => <div key={visualStyle} className="scroll-area-story-card scroll-area-story-small">
        <ScrollArea aria-label={`${mode} ${visualStyle}`} visualStyle={visualStyle} maxHeight={160}><Notes /></ScrollArea>
      </div>)}
    </div>)}</div>,
}

/** No scrollbar, no name and no keyboard stop until the content gets longer than its place. */
export const OnlyWhenNeeded: Story = {
  name: 'Stops the keyboard only when it scrolls',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: function OnlyWhenNeededStory() {
    const [count, setCount] = useState(1)
    return <div className="scroll-area-story-log">
      <div className="scroll-area-story-card scroll-area-story-flex">
        <ScrollArea aria-label="Notes"><Notes count={count} /></ScrollArea>
      </div>
      <Button size="x-small" onClick={() => setCount(count === 1 ? 9 : 1)}>Change</Button>
    </div>
  },
  play: async ({ canvas, canvasElement }: StoryContext<ScrollAreaProps>) => {
    const area = canvasElement.querySelector<HTMLElement>('.ads-scroll-area__viewport')!
    const change = canvas.getByRole('button', { name: 'Change' })
    await expect(canvas.queryByRole('region')).toBeNull()
    await expect(area).not.toHaveAttribute('tabindex')
    await expect(area).not.toHaveAttribute('aria-label')
    await userEvent.click(change)
    // Without maxHeight: the flex layout around it decides the height.
    await waitFor(() => expect(area).toHaveAttribute('tabindex', '0'))
    await expect(canvas.getByRole('region', { name: 'Notes' })).toBe(area)
    await expect(area.getBoundingClientRect().height).toBeLessThanOrEqual(200)
    await userEvent.click(change)
    await waitFor(() => expect(area).not.toHaveAttribute('tabindex'))
  },
}

export const Contract: Story = {
  name: 'Warns about mistakes',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <Notes count={1} />,
  play: async () => {
    await expect(getScrollAreaIssues({ children: 'Text', 'aria-label': 'Notes' })).toEqual([])
    await expect(getScrollAreaIssues({ children: 'Text', 'aria-labelledby': 'title' })).toEqual([])
    await expect(getScrollAreaIssues({ children: 'Text' })[0]).toContain('needs a name')
    await expect(getScrollAreaIssues({ 'aria-label': 'Notes' })[0]).toContain('needs children')
    await expect(getScrollAreaIssues({ children: 'Text', 'aria-label': 'Notes', orientation: 'vertical' })[0]).toContain('no orientation')
  },
}
