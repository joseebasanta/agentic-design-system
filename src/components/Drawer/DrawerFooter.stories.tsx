import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Button, Checkbox, DrawerBody, DrawerFooter, DrawerHeader, DrawerSection, LinkButton } from '@joseebasanta/agentic-design-system'
import { drawerFooterDefaults } from './Drawer.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { DrawerDemo } from './Drawer.fixtures'

const defaultTables = argTableFromDefaults(drawerFooterDefaults)

const meta = {
  title: 'Components/Drawer/DrawerFooter',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-drawerfooter',
  component: DrawerFooter,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'layout'],
  parameters: { layout: 'padded', docs: { story: { inline: false, height: '420px' } } },
  args: {
    children: [
      <Button key="cancel" appearance="neutral" visualStyle="stroke" onClick={fn()}>Cancel</Button>,
      <Button key="save" onClick={fn()}>Continue</Button>,
    ],
  },
  argTypes: { children: { control: false }, leadingContent: { control: false }, fullWidth: { control: 'boolean', table: defaultTables.fullWidth } },
  render: (args) => (
    <DrawerDemo>
      <DrawerHeader title="Service fee" />
      <DrawerBody><DrawerSection>Content</DrawerSection></DrawerBody>
      <DrawerFooter {...args} />
    </DrawerDemo>
  ),
} satisfies Meta<typeof DrawerFooter>
export default meta
type Story = StoryObj<typeof meta>

/** Two buttons share the width. The main one goes last. */
export const TwoButtons: Story = { name: 'Continue or cancel' }

/** A choice that belongs to the button goes next to it. */
export const WithCheckbox: Story = { name: 'Add a choice', args: { leadingContent: <Checkbox label="Don't show again" /> } }

/** A link for something less important, such as help. */
export const WithLink: Story = {
  name: 'Add a link',
  args: { leadingContent: <LinkButton appearance="neutral" underline="always" onClick={fn()}>Get help</LinkButton> },
}
