import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  Badge, NotificationFeed, NotificationFeedList, NotificationFeedTab, NotificationFeedTabs,
} from '@joseebasanta/agentic-design-system'
import { notificationFeedTabDefaults } from './NotificationFeed.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'

const defaultTables = argTableFromDefaults(notificationFeedTabDefaults)

const meta = {
  title: 'Components/NotificationFeed/NotificationFeedTab',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-notificationfeedtab',
  component: NotificationFeedTab,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'feedback'],
  parameters: { layout: 'padded' },
  args: { value: 'inbox', children: 'Inbox' },
  argTypes: { badge: { control: false }, value: { control: false }, dividerBefore: { control: 'boolean', table: defaultTables.dividerBefore } },
  render: (args) => (
    <NotificationFeed inline aria-label="Notifications">
      <NotificationFeedTabs value="all" onValueChange={() => {}}>
        <NotificationFeedTab value="all">All</NotificationFeedTab>
        <NotificationFeedTab {...args} />
      </NotificationFeedTabs>
      <NotificationFeedList />
    </NotificationFeed>
  ),
} satisfies Meta<typeof NotificationFeedTab>
export default meta
type Story = StoryObj<typeof meta>

/** One word. */
export const Label: Story = { name: 'Only a word' }

/** The number of new ones. Its `aria-label` says what the number means. */
export const WithCount: Story = {
  name: 'With a count',
  args: { badge: <Badge size="small" color="red" visualStyle="filled" aria-label="2 unread">2</Badge> },
}

/** A line before a tab that is not like the others. */
export const WithDivider: Story = { name: 'After a line', args: { value: 'archived', children: 'Archived', dividerBefore: true } }
