import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import {
  Avatar, Button, CompactButton, Icon, KeyIcon, NotificationFeed, NotificationFeedFile, NotificationFeedItem, NotificationFeedList, NotificationFeedMessage,
} from '@joseebasanta/agentic-design-system'
import { notificationFeedItemDefaults } from './NotificationFeed.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { companies, person } from './NotificationFeed.fixtures'

const defaultTables = argTableFromDefaults(notificationFeedItemDefaults)

const meta = {
  title: 'Components/NotificationFeed/NotificationFeedItem',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-notificationfeeditem',
  component: NotificationFeedItem,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'feedback'],
  parameters: { layout: 'padded' },
  args: {
    unread: true,
    media: <Avatar size={40} {...person(0)} />,
    title: <><strong>James Brown</strong> joined <strong>Final presentation</strong></>,
    time: '8 min ago',
    dateTime: '2026-03-21T03:12Z',
    description: companies.horizon.name,
    descriptionMedia: <img src={companies.horizon.logo} alt="" />,
    href: '#final-presentation',
    actions: <CompactButton icon={<Icon name="more-2-line" />} aria-label="More about James Brown" onClick={fn()} />,
  },
  argTypes: {
    title: { control: false }, media: { control: false }, descriptionMedia: { control: false }, actions: { control: false }, children: { control: false },
    onClick: { control: false },
    unread: { control: 'boolean', table: defaultTables.unread },
    unreadLabel: { control: 'text', table: defaultTables.unreadLabel },
  },
  render: (args) => (
    <NotificationFeed inline aria-label="Notifications"><NotificationFeedList><NotificationFeedItem {...args} /></NotificationFeedList></NotificationFeed>
  ),
} satisfies Meta<typeof NotificationFeedItem>
export default meta
type Story = StoryObj<typeof meta>

/** Who did what, when and where. The whole row goes to it. */
export const News: Story = { name: 'Something happened' }

/** Somebody waits for an answer. People give it here, and the main button goes last. */
export const Request: Story = {
  name: 'A request to answer',
  args: {
    media: <Avatar size={40} {...person(1)} />,
    title: <><strong>Sophia Williams</strong> asks to edit <strong>synergy.fig</strong></>,
    time: '2 hours ago',
    href: '#synergy',
    actions: undefined,
    children: [
      <Button key="deny" size="x-small" appearance="neutral" visualStyle="stroke" onClick={fn()}>Deny</Button>,
      <Button key="approve" size="x-small" onClick={fn()}>Approve</Button>,
    ],
  },
}

/** A file people can open from the row, or a message they can read there. */
export const FileOrMessage: Story = {
  name: 'With a file or a message',
  args: {
    unread: false,
    media: <Avatar size={40} {...person(2)} />,
    title: <><strong>Arthur Taylor</strong> uploaded <strong>arthur.csv</strong></>,
    time: '3 hours ago',
    href: '#files',
    actions: undefined,
    children: [
      <NotificationFeedFile key="file" href="#arthur.csv" sublabel="4 MB">arthur.csv</NotificationFeedFile>,
      <NotificationFeedMessage key="message">Here are the numbers for March.</NotificationFeedMessage>,
    ],
  },
}

/** A system has an icon instead of a face, and a short text shows in bold. */
export const System: Story = {
  name: 'From a system',
  args: {
    media: <KeyIcon icon={<Icon name="focus-2-line" />} color="orange" />,
    title: 'Campaign milestone',
    time: '3 days ago',
    description: 'Spring sale reached 150% of its goal',
    descriptionMedia: undefined,
    href: '#campaign',
    actions: undefined,
  },
}
