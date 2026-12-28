import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import {
  Button, Icon, LinkButton, NotificationFeed, NotificationFeedFooter,
} from '@joseebasanta/agentic-design-system'
import { notificationFeedFooterDefaults } from './NotificationFeed.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'

const defaultTables = argTableFromDefaults(notificationFeedFooterDefaults)

const meta = {
  title: 'Components/NotificationFeed/NotificationFeedFooter',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-notificationfeedfooter',
  component: NotificationFeedFooter,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'feedback'],
  parameters: { layout: 'padded' },
  args: {
    children: (
      <LinkButton size="small" appearance="neutral" underline="interaction" href="#settings" leadingIcon={<Icon name="settings-2-line" size={16} />}>
        Manage notifications
      </LinkButton>
    ),
  },
  argTypes: { children: { control: false }, navigateLabel: { control: 'text', table: defaultTables.navigateLabel }, fullWidth: { control: 'boolean', table: defaultTables.fullWidth } },
  render: (args) => <NotificationFeed inline aria-label="Notifications"><NotificationFeedFooter {...args} /></NotificationFeed>,
} satisfies Meta<typeof NotificationFeedFooter>
export default meta
type Story = StoryObj<typeof meta>

/** Which keys to press, and a link to the settings. */
export const KeysAndLink: Story = { name: 'Keys and a link' }

/** A short feed goes on to a page with all of them. */
export const SeeAll: Story = {
  name: 'See all',
  args: { fullWidth: true, children: <LinkButton appearance="neutral" underline="interaction" href="#notifications">See all notifications</LinkButton> },
}

/** Something that works on all rows. */
export const WideButton: Story = {
  name: 'One wide button',
  args: { fullWidth: true, children: <Button size="x-small" appearance="neutral" visualStyle="stroke" onClick={fn()}>Archive all</Button> },
}
