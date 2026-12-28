import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import {
  CompactButton, Icon, LinkButton, NotificationFeed, NotificationFeedHeader,
} from '@joseebasanta/agentic-design-system'

const meta = {
  title: 'Components/NotificationFeed/NotificationFeedHeader',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-notificationfeedheader',
  component: NotificationFeedHeader,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'feedback'],
  parameters: { layout: 'padded' },
  args: { title: 'Notifications' },
  argTypes: { actions: { control: false } },
  render: (args) => <NotificationFeed inline><NotificationFeedHeader {...args} /></NotificationFeed>,
} satisfies Meta<typeof NotificationFeedHeader>
export default meta
type Story = StoryObj<typeof meta>

/** One link for what people do most. Leave it out when nothing is unread. */
export const WithLink: Story = {
  name: 'Mark all as read',
  args: { actions: <LinkButton underline="interaction" onClick={fn()}>Mark all as read</LinkButton> },
}

/** A button with only an icon, such as settings. */
export const WithButton: Story = {
  name: 'With an icon button',
  args: { actions: <CompactButton icon={<Icon name="settings-2-line" />} fullRadius aria-label="Notification settings" onClick={fn()} /> },
}
