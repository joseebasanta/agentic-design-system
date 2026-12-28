import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import {
  Badge, CompactButton, Icon, NotificationFeed, NotificationFeedHeader, NotificationFeedList, NotificationFeedTab, NotificationFeedTabs,
} from '@joseebasanta/agentic-design-system'
import type { NotificationFeedTabsProps } from '@joseebasanta/agentic-design-system'
import { useState } from 'react'

function Demo({ value: initial, onValueChange, ...props }: NotificationFeedTabsProps) {
  const [value, setValue] = useState(initial)
  return (
    <NotificationFeed inline>
      <NotificationFeedHeader title="Notifications" />
      <NotificationFeedTabs {...props} value={value} onValueChange={(next) => { onValueChange(next); setValue(next) }} />
      <NotificationFeedList emptyMessage={`Here are the rows of "${value}".`} />
    </NotificationFeed>
  )
}

const meta = {
  title: 'Components/NotificationFeed/NotificationFeedTabs',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-notificationfeedtabs',
  component: NotificationFeedTabs,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'feedback'],
  parameters: { layout: 'padded' },
  args: {
    value: 'all',
    onValueChange: fn(),
    children: [
      <NotificationFeedTab key="all" value="all">All</NotificationFeedTab>,
      <NotificationFeedTab key="inbox" value="inbox" badge={<Badge size="small" color="red" visualStyle="filled" aria-label="2 unread">2</Badge>}>Inbox</NotificationFeedTab>,
    ],
  },
  argTypes: { children: { control: false }, actions: { control: false }, value: { control: false } },
  render: (args) => <Demo {...args} />,
} satisfies Meta<typeof NotificationFeedTabs>
export default meta
type Story = StoryObj<typeof meta>

/** Two tabs are enough for most products: everything, and what is new. */
export const TwoTabs: Story = { name: 'Two tabs' }

/** Four at most. A line sets apart the one that is different. A filter goes at the end. */
export const FourTabs: Story = {
  name: 'Four tabs and a filter',
  args: {
    actions: <CompactButton icon={<Icon name="filter-3-fill" />} fullRadius aria-label="Filter notifications" onClick={fn()} />,
    children: [
      <NotificationFeedTab key="all" value="all">All</NotificationFeedTab>,
      <NotificationFeedTab key="inbox" value="inbox" badge={<Badge size="small" color="red" visualStyle="filled" aria-label="2 unread">2</Badge>}>Inbox</NotificationFeedTab>,
      <NotificationFeedTab key="following" value="following">Following</NotificationFeedTab>,
      <NotificationFeedTab key="archived" value="archived" dividerBefore>Archived</NotificationFeedTab>,
    ],
  },
}
