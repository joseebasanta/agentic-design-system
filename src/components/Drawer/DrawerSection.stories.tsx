import type { Meta, StoryObj } from '@storybook/react-vite'
import { DrawerBody, DrawerHeader, DrawerSection } from '@joseebasanta/agentic-design-system'
import { DrawerDemo } from './Drawer.fixtures'

const meta = {
  title: 'Components/Drawer/DrawerSection',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-drawersection',
  component: DrawerSection,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'layout'],
  parameters: { layout: 'padded', docs: { story: { inline: false, height: '420px' } } },
  args: { title: 'Contact', children: 'sophia@example.com' },
  argTypes: { title: { control: 'text' }, children: { control: 'text' } },
  render: (args) => (
    <DrawerDemo>
      <DrawerHeader title="Profile" />
      <DrawerBody>
        <DrawerSection {...args} />
        <DrawerSection title="Regional preferences">English (US)</DrawerSection>
      </DrawerBody>
    </DrawerDemo>
  ),
} satisfies Meta<typeof DrawerSection>
export default meta
type Story = StoryObj<typeof meta>

/** Titles split the content in groups, for the eyes and for screen readers. */
export const TitledGroups: Story = { name: 'Split the content in groups' }
