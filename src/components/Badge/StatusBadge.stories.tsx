import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { StatusBadge } from '@joseebasanta/agentic-design-system'
import { statusBadgeDefaults } from './Badge.defaults'
import { statusBadgeStatuses, statusBadgeVisualStyles } from './Badge.contract'
import { argTableFromDefaults } from '../../storybook/argTable'
import { PaymentsTable } from './examples'
import './Badge.stories.css'

const defaultTables = argTableFromDefaults(statusBadgeDefaults)

const meta = {
  title: 'Components/Badge/StatusBadge',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-statusbadge',
  component: StatusBadge,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'feedback'],
  parameters: { layout: 'padded' },
  args: { children: 'Paid', status: 'success', visualStyle: statusBadgeDefaults.visualStyle, dot: statusBadgeDefaults.dot },
  argTypes: {
    children: { control: 'text' },
    status: { control: 'select', options: statusBadgeStatuses },
    visualStyle: { control: 'inline-radio', options: statusBadgeVisualStyles, table: defaultTables.visualStyle },
    dot: { control: 'boolean', table: defaultTables.dot },
  },
} satisfies Meta<typeof StatusBadge>
export default meta
type Story = StoryObj<typeof meta>

/** One state, in words. Try every status to see its icon and color. */
export const OneStatus: Story = {
  name: 'One status',
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Paid')).toBeVisible()
  },
}

/**
 * The state of each row in a table. Turn your data into a status in one place, so a state always
 * looks the same. Full code: `examples/PaymentsTable.tsx`.
 */
export const StatesInATable: Story = {
  name: 'Show the state of each payment',
  parameters: { controls: { disable: true } },
  render: () => <PaymentsTable payments={[
    { id: '1', customer: 'Sophia Williams', amount: '$120.00', state: 'paid' },
    { id: '2', customer: 'Arthur Taylor', amount: '$64.50', state: 'processing' },
    { id: '3', customer: 'Emma Wright', amount: '$1,980.00', state: 'review' },
    { id: '4', customer: 'James Brown', amount: '$32.00', state: 'failed' },
    { id: '5', customer: 'Laura Perez', amount: '$75.00', state: 'refunded' },
    { id: '6', customer: 'Matthew Johnson', amount: '$18.00', state: 'canceled' },
  ]} />,
  play: async ({ canvas }) => {
    for (const name of ['Paid', 'Processing', 'Needs review', 'Failed', 'Refunded', 'Canceled']) {
      await expect(canvas.getByRole('cell', { name })).toBeVisible()
    }
  },
}

/** `lighter` makes one status stand out, such as next to the title of a page. */
export const NextToATitle: Story = {
  name: 'Show the state of a page',
  parameters: { controls: { disable: true } },
  render: () => <div className="badge-story-row">
    <h2 className="ads-type-label-lg" style={{ margin: 0, color: 'var(--ads-color-text-strong-950)' }}>Weekly report</h2>
    <StatusBadge status="pending" visualStyle="lighter">In progress</StatusBadge>
  </div>,
}
