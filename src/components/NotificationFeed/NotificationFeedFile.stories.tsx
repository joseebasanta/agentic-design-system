import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  NotificationFeedFile,
} from '@joseebasanta/agentic-design-system'

const meta = {
  title: 'Components/NotificationFeed/NotificationFeedFile',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-notificationfeedfile',
  component: NotificationFeedFile,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'feedback'],
  parameters: { layout: 'padded' },
  args: { children: 'arthur.csv', sublabel: '4 MB' },
  argTypes: { onClick: { control: false }, href: { control: 'text' } },
  render: (args) => <div style={{ display: 'flex' }}><NotificationFeedFile {...args} /></div>,
} satisfies Meta<typeof NotificationFeedFile>
export default meta
type Story = StoryObj<typeof meta>

/** With `href`, people open the file without going to the page of the notification. */
export const Link: Story = { name: 'Open the file', args: { href: '#arthur.csv' } }

/** Without `href` or `onClick` it only names the file, and the row goes to it. */
export const NameOnly: Story = { name: 'Only the name' }
