import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Badge, DrawerBody, DrawerHeader, DrawerSection, Icon, LinkButton, TextInput } from '@joseebasanta/agentic-design-system'
import { drawerHeaderDefaults } from './Drawer.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { DrawerDemo } from './Drawer.fixtures'

const defaultTables = argTableFromDefaults(drawerHeaderDefaults)

const meta = {
  title: 'Components/Drawer/DrawerHeader',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-drawerheader',
  component: DrawerHeader,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'layout'],
  parameters: { layout: 'padded', docs: { story: { inline: false, height: '420px' } } },
  args: { title: 'Service fee', description: 'Configure your pricing and terms' },
  argTypes: {
    title: { control: 'text' },
    description: { control: 'text' },
    dismissLabel: { control: 'text', table: defaultTables.dismissLabel },
    leadingIcon: { control: false }, badge: { control: false }, actions: { control: false }, children: { control: false },
  },
  render: (args) => (
    <DrawerDemo>
      <DrawerHeader {...args} />
      <DrawerBody><DrawerSection>Content</DrawerSection></DrawerBody>
    </DrawerDemo>
  ),
} satisfies Meta<typeof DrawerHeader>
export default meta
type Story = StoryObj<typeof meta>

/** A title and one short sentence. Leave the description out when the title says enough. */
export const TitleAndDescription: Story = { name: 'Say what the drawer is about' }

/** With a description, the icon gets a circle. It is decoration, so the title must make sense without it. */
export const WithIcon: Story = {
  name: 'Add an icon',
  args: { title: 'History', description: 'Changes in the last 30 days', leadingIcon: <Icon name="history-line" size={24} /> },
}

/** A number next to the title, and an action for the whole drawer. */
export const WithActions: Story = {
  name: 'Add a number and an action',
  args: {
    title: 'Notifications', description: undefined, badge: <Badge color="red" visualStyle="filled" aria-label="2 new">2</Badge>,
    actions: <LinkButton appearance="neutral" underline="interaction" onClick={fn()}>Mark all as read</LinkButton>,
  },
}

/** What you put inside the header stays in view while the rest scrolls. */
export const WithSearch: Story = {
  name: 'Keep a search field in view',
  args: { title: 'Help', description: undefined, children: <TextInput label="Search for help" type="search" leadingIcon={<Icon name="search-2-line" />} /> },
}
