import type { Meta, StoryObj } from '@storybook/react-vite'
import { DrawerBody, DrawerHeader, DrawerSection } from '@joseebasanta/agentic-design-system'
import { DrawerDemo } from './Drawer.fixtures'

const meta = {
  title: 'Components/Drawer/DrawerBody',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-drawerbody',
  component: DrawerBody,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'layout'],
  parameters: { layout: 'padded', docs: { story: { inline: false, height: '420px' } } },
  args: { children: <DrawerSection>{'The content scrolls between the header and the footer. '.repeat(30)}</DrawerSection> },
  argTypes: { children: { control: false } },
  render: (args) => (
    <DrawerDemo>
      <DrawerHeader title="Terms" />
      <DrawerBody {...args} />
    </DrawerDemo>
  ),
} satisfies Meta<typeof DrawerBody>
export default meta
type Story = StoryObj<typeof meta>

/** Long content scrolls here, also with the keyboard. The header and the footer stay in place. */
export const LongText: Story = { name: 'Scroll long content' }
