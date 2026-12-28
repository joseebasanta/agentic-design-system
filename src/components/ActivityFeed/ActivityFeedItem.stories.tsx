import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { ActivityFeed, ActivityFeedFile, ActivityFeedItem, CompactButton, Icon } from '@joseebasanta/agentic-design-system'
import { activityFeedItemDefaults } from './ActivityFeed.defaults'
import { activityFeedItemStatuses } from './ActivityFeed.contract'
import { argTableFromDefaults } from '../../storybook/argTable'
import './ActivityFeed.stories.css'

const defaultTables = argTableFromDefaults(activityFeedItemDefaults)

const meta = {
  title: 'Components/ActivityFeed/ActivityFeedItem',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-activityfeeditem',
  component: ActivityFeedItem,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'layout'],
  parameters: { layout: 'padded' },
  args: {
    icon: <Icon name="robot-2-line" />,
    status: activityFeedItemDefaults.status,
    title: <><strong>Report agent</strong> wrote <strong>Q2 financial report</strong></>,
    time: '4 min ago',
    dateTime: '2026-03-21T03:12Z',
    actions: <CompactButton size="medium" fullRadius icon={<Icon name="more-2-line" />} aria-label="More for Q2 financial report" onClick={fn()} />,
    children: <ActivityFeedFile sublabel="4 MB" href="/files/apex-report.pdf">apex-report.pdf</ActivityFeedFile>,
  },
  argTypes: {
    title: { control: false },
    time: { control: 'text' },
    dateTime: { control: 'text' },
    avatar: { control: 'text' },
    icon: { control: false },
    status: { control: 'select', options: activityFeedItemStatuses, table: defaultTables.status },
    actions: { control: false },
    children: { control: false },
  },
  render: (args) => <ActivityFeed className="activity-feed-story-column"><ActivityFeedItem {...args} /></ActivityFeed>,
} satisfies Meta<typeof ActivityFeedItem>
export default meta
type Story = StoryObj<typeof meta>

/**
 * Always put it inside an ActivityFeed. Use `avatar` for a person and `icon` for a system, team or
 * agent. Put the names in `<strong>`, so people can scan them.
 */
export const OneActivity: Story = {
  name: 'One activity',
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('listitem')).toHaveTextContent('Report agent wrote Q2 financial report 4 min ago')
    await expect(canvas.getByRole('button', { name: 'More for Q2 financial report' })).toBeVisible()
  },
}
