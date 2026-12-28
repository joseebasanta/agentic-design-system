import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, waitFor, within } from 'storybook/test'
import { LinkButton, ProgressBar } from '@joseebasanta/agentic-design-system'
import { argTableFromDefaults } from '../../storybook/argTable'
import { getCircularProgressBarIssues, getProgressBarIssues, progressRoles, progressStatuses } from './ProgressBar.contract'
import { progressBarDefaults } from './ProgressBar.defaults'
import { ImportContacts, PlanUsage } from './examples'
import './ProgressBar.stories.css'

const defaultTables = argTableFromDefaults(progressBarDefaults)

const meta = {
  title: 'Components/ProgressBar/ProgressBar',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-progressbar',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'feedback'],
  component: ProgressBar,
  parameters: { layout: 'padded' },
  args: { children: 'Storage', value: 80, description: '8 GB of 10 GB used.' },
  argTypes: {
    children: { control: 'text' },
    value: { control: { type: 'range', min: 0, max: 100 } },
    max: { control: 'number', table: defaultTables.max },
    status: { control: 'inline-radio', options: progressStatuses, table: defaultTables.status },
    showValue: { control: 'boolean', table: defaultTables.showValue },
    valueLabel: { control: 'text' },
    description: { control: 'text' },
    role: { control: 'inline-radio', options: progressRoles, table: defaultTables.role },
    'aria-label': { control: 'text' },
    'aria-labelledby': { control: false },
    ref: { control: false },
  },
} satisfies Meta<typeof ProgressBar>
export default meta
type Story = StoryObj<typeof meta>

/** Move the value, or remove the label to see only the bar. */
export const Playground: Story = {
  tags: ['!manifest'],
  render: (args) => <div className="progress-story-card"><ProgressBar {...args} /></div>,
}

const gallery = { layout: 'padded', controls: { disable: true } }

/**
 * How much of a plan is used, with a warning when it is almost full.
 * Copy `examples/PlanUsage.tsx`: it is an example, not a package export.
 */
export const Usage: Story = {
  name: 'How much is used',
  parameters: gallery,
  render: () => <div className="progress-story-card"><PlanUsage storage={{ usedGb: 6, totalGb: 10 }} images={{ used: 9, total: 10 }} /></div>,
  play: async ({ canvas }) => {
    const images = canvas.getByRole('meter', { name: 'Images' })
    await expect(images).toHaveAttribute('aria-valuenow', '9')
    await expect(images).toHaveAttribute('aria-valuemax', '10')
    await expect(images).toHaveAttribute('aria-valuetext', '9 of 10')
    await expect(images).toHaveAccessibleDescription('1 left this month. Compare plans')
    await expect(canvas.getByRole('meter', { name: 'Storage' })).toHaveAttribute('aria-valuetext', '60%')
  },
}

/**
 * Something people wait for. It says how much is done, and tells everybody when it ends.
 * Copy `examples/ImportContacts.tsx`: it is an example, not a package export.
 */
export const Waiting: Story = {
  name: 'Something that takes a while',
  parameters: gallery,
  render: () => <div className="progress-story-card"><ImportContacts /></div>,
}

/** The place already says what it is about, so there is no label. `aria-label` still names it. */
export const OnlyTheBar: Story = {
  name: 'Only the bar',
  parameters: gallery,
  render: () => <div className="progress-story-column"><ProgressBar value={80} aria-label="Uploading introduction.mp4" /></div>,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('progressbar', { name: 'Uploading introduction.mp4' })).toHaveAttribute('aria-valuenow', '80')
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

const upgrade = <><LinkButton size="small" href="#plans">Upgrade</LinkButton> to unlock unlimited data storage.</>
const box = (element: Element) => element.getBoundingClientRect()

export const Matrix: Story = {
  name: 'Figma Matrix · label, values and colors',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => (
    <div className="progress-story-surfaces">
      {(['light', 'dark'] as const).map((mode) => (
        <div key={mode} data-color-scope="" data-color-mode={mode} data-color-brand="orange" data-color-neutral="slate" className="progress-story-surface">
          <div className="progress-story-bars">
            <ProgressBar value={80} description={upgrade}>Data Storage</ProgressBar>
            <ProgressBar value={80}>Data Storage</ProgressBar>
            <ProgressBar value={80} aria-label="Data Storage" />
            {[0, 1, 10, 50, 90, 99, 100].map((value) => <ProgressBar key={value} value={value} aria-label={`${value} percent`} showValue={false} />)}
            {progressStatuses.map((status) => <ProgressBar key={status} value={40} status={status} valueLabel={status} aria-label={status} />)}
          </div>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas, canvasElement, step }) => {
    const [withText, withLabel, inline] = [...canvasElement.querySelectorAll('.ads-progress-bar')] as [Element, Element, Element]
    await step('Figma sizes', async () => {
      await expect([box(withText).height, box(withLabel).height, box(inline).height]).toEqual([54, 32, 16])
      const track = within(withText as HTMLElement).getByRole('progressbar')
      await expect([box(track).top - box(withText).top, box(track).height, box(track).width]).toEqual([26, 6, 320])
      await waitFor(() => expect(box(track.firstElementChild!).width).toBeCloseTo(256, 0))
      const value = within(inline as HTMLElement).getByText('80%')
      await expect(box(value).left - box(within(inline as HTMLElement).getByRole('progressbar')).right).toBe(8)
    })
    await step('Nothing at 0, a dot at 1, and full only at 100', async () => {
      const bar = (value: number) => canvas.getAllByRole('progressbar', { name: `${value} percent` })[0]!
      await expect(bar(0).children).toHaveLength(0)
      await expect(box(bar(1).firstElementChild!).width).toBe(6)
      await expect(box(bar(99).firstElementChild!).width).toBeLessThan(320)
      await expect(box(bar(100).firstElementChild!).width).toBe(320)
    })
    await step('Every status has its own color', async () => {
      const colors = progressStatuses.map((status) => getComputedStyle(canvas.getAllByRole('progressbar', { name: status })[0]!.firstElementChild!).backgroundColor)
      await expect(new Set(colors).size).toBe(4)
    })
  },
}

export const LongText: Story = {
  name: 'Long text and right to left',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => (
    <div className="progress-story-column">
      <div className="progress-story-narrow">
        <ProgressBar value={1204} max={98304} valueLabel="1,204 of 98,304" description="It continues when you close this page.">Importing contacts from another account</ProgressBar>
      </div>
      <div className="progress-story-narrow"><ProgressBar value={12} valueLabel="12 of 100">Importing your contacts</ProgressBar></div>
      <div className="progress-story-narrow"><ProgressBar value={12}>Donaudampfschifffahrtsgesellschaft</ProgressBar></div>
      <div dir="rtl"><ProgressBar value={30} description="۳ من ۱۰">التخزين</ProgressBar></div>
    </div>
  ),
  play: async ({ canvasElement, canvas }) => {
    for (const narrow of canvasElement.querySelectorAll('.progress-story-narrow')) await expect(narrow.scrollWidth).toBe(160)
    const track = canvas.getByRole('progressbar', { name: 'التخزين' })
    await expect(box(track.firstElementChild!).right).toBe(box(track).right)
  },
}

export const ImportTest: Story = {
  name: 'Test · import until it is done',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <ImportContacts total={3} />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Import contacts' }))
    await expect(await canvas.findByRole('progressbar', { name: 'Importing contacts' })).toBeVisible()
    await waitFor(() => expect(canvas.getByText('Done. 3 contacts are ready to use.')).toBeVisible(), { timeout: 4000 })
    await expect(canvas.getByRole('progressbar', { name: 'Contacts imported' })).toHaveAttribute('aria-valuetext', '100%')
  },
}

export const Contract: Story = {
  name: 'Usage warnings and rounding',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => (
    <div className="progress-story-column">
      {[[996, 1000], [57, 100], [29, 100], [1, 3], [12, 10], [-1, 10], [Number.NaN, 10], [50, 0]].map(([value, max]) => (
        <ProgressBar key={`${value}/${max}`} value={value!} max={max}>{`${value} of ${max}`}</ProgressBar>
      ))}
      <ProgressBar value={1} aria-labelledby="elsewhere" aria-describedby="more" showValue={false} />
      <p id="elsewhere">Name from another place</p><p id="more">More about it</p>
    </div>
  ),
  play: async ({ canvas, step }) => {
    await step('Rounds down, and stays between 0 and max', async () => {
      const says = (name: string) => canvas.getByRole('progressbar', { name }).getAttribute('aria-valuetext')
      await expect(says('996 of 1000')).toBe('99%')
      await expect(says('57 of 100')).toBe('57%')
      await expect(says('29 of 100')).toBe('29%')
      await expect(says('1 of 3')).toBe('33%')
      await expect(says('12 of 10')).toBe('100%')
      await expect(says('-1 of 10')).toBe('0%')
      await expect(says('NaN of 10')).toBe('0%')
      await expect(says('50 of 0')).toBe('50%')
    })
    await step('A name and a description from another place', async () => {
      await expect(canvas.getByRole('progressbar', { name: 'Name from another place' })).toHaveAccessibleDescription('More about it')
    })
    await step('Messages', async () => {
      const good = { value: 8, max: 10, children: 'Storage' }
      const bar = (props: object) => getProgressBarIssues({ ...good, ...props }).join(' ')
      await expect(bar({})).toBe('')
      await expect(bar({ value: 11 })).toMatch(/from 0 to 10/)
      await expect(bar({ value: undefined })).toMatch(/from 0 to 10/)
      await expect(bar({ max: 0 })).toMatch(/above 0/)
      await expect(bar({ children: undefined })).toMatch(/needs a name/)
      await expect(bar({ children: undefined, 'aria-label': 'Storage', description: 'Text' })).toMatch(/only shows with a label/)
      await expect(bar({ status: 'blue' })).toMatch(/status must be/)
      await expect(bar({ status: 'error' })).toMatch(/changes only the color/)
      await expect(bar({ status: 'error', description: 'Try again.' })).toBe('')
      const circle = (props: object) => getCircularProgressBarIssues({ value: 3, max: 5, 'aria-label': 'Setup', ...props }).join(' ')
      await expect(circle({})).toBe('')
      await expect(circle({ 'aria-label': undefined })).toMatch(/needs a name/)
      await expect(circle({ size: 40 })).toMatch(/size must be/)
      await expect(circle({ size: 48, showValue: true })).toMatch(/no room/)
      await expect(circle({ valueLabel: '9 of 10' })).toMatch(/5 characters/)
    })
  },
}
