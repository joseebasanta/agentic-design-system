import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'
import { CircularProgressBar } from '@joseebasanta/agentic-design-system'
import { argTableFromDefaults } from '../../storybook/argTable'
import { circularProgressBarSizes, progressRoles, progressStatuses } from './ProgressBar.contract'
import { circularProgressBarDefaults } from './ProgressBar.defaults'
import { AccountSetup } from './examples'
import './ProgressBar.stories.css'

const defaultTables = argTableFromDefaults(circularProgressBarDefaults)

const meta = {
  title: 'Components/ProgressBar/CircularProgressBar',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-circularprogressbar',
  component: CircularProgressBar,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'feedback'],
  parameters: { layout: 'padded' },
  args: { value: 75, 'aria-label': 'Setup' },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 100 } },
    max: { control: 'number', table: defaultTables.max },
    status: { control: 'inline-radio', options: progressStatuses, table: defaultTables.status },
    size: { control: 'inline-radio', options: circularProgressBarSizes, table: defaultTables.size },
    showValue: { control: 'boolean', table: defaultTables.showValue },
    valueLabel: { control: 'text' },
    role: { control: 'inline-radio', options: progressRoles, table: defaultTables.role },
    'aria-label': { control: 'text' },
    'aria-labelledby': { control: false },
    ref: { control: false },
  },
} satisfies Meta<typeof CircularProgressBar>
export default meta
type Story = StoryObj<typeof meta>

/** One number that matters, next to its text. */
export const Circle: Story = { name: 'One number' }

const gallery = { layout: 'padded', controls: { disable: true } }

/**
 * How much of a setup is done, next to a heading that names it.
 * Copy `examples/AccountSetup.tsx`: it is an example, not a package export.
 */
export const Setup: Story = {
  name: 'Steps of a setup',
  parameters: gallery,
  render: () => <AccountSetup done={3} total={5} next="invite your team" />,
  play: async ({ canvas }) => {
    const circle = canvas.getByRole('progressbar', { name: 'Set up your account' })
    await expect(circle).toHaveAttribute('aria-valuenow', '3')
    await expect(circle).toHaveAttribute('aria-valuetext', '60%')
  },
}

export const CircularMatrix: Story = {
  name: 'Figma Matrix · sizes and values',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => (
    <div className="progress-story-surfaces">
      {(['light', 'dark'] as const).map((mode) => (
        <div key={mode} data-color-scope="" data-color-mode={mode} data-color-brand="orange" data-color-neutral="slate" className="progress-story-surface">
          {circularProgressBarSizes.map((size) => (
            <div key={size} className="progress-story-row">
              {[0, 25, 50, 75, 100].map((value) => <CircularProgressBar key={value} value={value} size={size} aria-label={`${size}, ${value}`} />)}
            </div>
          ))}
          <div className="progress-story-row">
            {progressStatuses.map((status) => <CircularProgressBar key={status} value={9} max={10} valueLabel="9/10" size={56} status={status} aria-label={status} />)}
            <CircularProgressBar value={50} showValue={false} aria-label="Without the number" />
          </div>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const size of circularProgressBarSizes) {
      const circle = canvas.getAllByRole('progressbar', { name: `${size}, 75` })[0]!
      const { width, height } = circle.getBoundingClientRect()
      await expect([width, height]).toEqual([size, size])
      const line = circle.querySelector('.ads-circular-progress-bar__line')!
      await expect(line.getAttribute('stroke-dasharray')).toBe('75 100')
      // Figma has no number at 48.
      await expect(within(circle).queryAllByText('75%')).toHaveLength(size === 48 ? 0 : 1)
    }
    await expect(within(canvas.getAllByRole('progressbar', { name: 'Without the number' })[0]!).queryByText('50%')).toBeNull()
  },
}
