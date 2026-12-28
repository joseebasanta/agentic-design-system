import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  NotificationFeedMessage,
} from '@joseebasanta/agentic-design-system'

const meta = {
  title: 'Components/NotificationFeed/NotificationFeedMessage',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-notificationfeedmessage',
  component: NotificationFeedMessage,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'feedback'],
  parameters: { layout: 'padded' },
  args: { children: "Fantastic! Let's dive right in 🚀" },
  argTypes: {},
  render: (args) => <div style={{ display: 'flex' }}><NotificationFeedMessage {...args} /></div>,
} satisfies Meta<typeof NotificationFeedMessage>
export default meta
type Story = StoryObj<typeof meta>

/** The words of one person, short enough to read in the row. */
export const Short: Story = { name: 'A comment' }
