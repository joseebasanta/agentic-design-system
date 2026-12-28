import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  Icon, KeyIcon, NotificationFeed, NotificationFeedHeader, NotificationFeedItem, NotificationFeedList,
} from '@joseebasanta/agentic-design-system'
import { notificationFeedListDefaults } from './NotificationFeed.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'

const defaultTables = argTableFromDefaults(notificationFeedListDefaults)

const meta = {
  title: 'Components/NotificationFeed/NotificationFeedList',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-notificationfeedlist',
  component: NotificationFeedList,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'feedback'],
  parameters: { layout: 'padded' },
  args: {
    children: [
      <NotificationFeedItem key="goal" title="Campaign milestone" time="3 days ago" href="#campaign" media={<KeyIcon icon={<Icon name="focus-2-line" />} color="orange" />} />,
      <NotificationFeedItem key="review" title="Performance reviews are due" time="4 days ago" href="#reviews" media={<KeyIcon icon={<Icon name="pie-chart-line" />} color="purple" />} />,
    ],
  },
  argTypes: { children: { control: false }, emptyMessage: { control: 'text', table: defaultTables.emptyMessage } },
  render: (args) => (
    <NotificationFeed inline>
      <NotificationFeedHeader title="Notifications" />
      <NotificationFeedList {...args} />
    </NotificationFeed>
  ),
} satisfies Meta<typeof NotificationFeedList>
export default meta
type Story = StoryObj<typeof meta>

/** Rows, newest first. */
export const Rows: Story = { name: 'With rows' }

/** Without rows it shows a message. Say what is empty, and keep it friendly. */
export const Empty: Story = { name: 'Nothing new', args: { children: [], emptyMessage: "You're all caught up." } }
