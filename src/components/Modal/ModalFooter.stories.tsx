import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Button, Checkbox, Icon, LinkButton, ModalBody, ModalFooter, ModalHeader } from '@joseebasanta/agentic-design-system'
import { modalFooterDefaults } from './Modal.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { ModalDemo } from './Modal.fixtures'

const defaultTables = argTableFromDefaults(modalFooterDefaults)

const meta = {
  title: 'Components/Modal/ModalFooter',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-modalfooter',
  component: ModalFooter,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'layout'],
  parameters: { layout: 'padded', docs: { story: { inline: false, height: '320px' } } },
  args: {
    children: [
      <Button key="cancel" size="small" appearance="neutral" visualStyle="stroke" onClick={fn()}>Cancel</Button>,
      <Button key="save" size="small" onClick={fn()}>Continue</Button>,
    ],
  },
  argTypes: { children: { control: false }, leadingContent: { control: false }, fullWidth: { control: 'boolean', table: defaultTables.fullWidth } },
  render: (args) => <ModalDemo><ModalHeader title="Service fee" /><ModalBody>Content</ModalBody><ModalFooter {...args} /></ModalDemo>,
} satisfies Meta<typeof ModalFooter>
export default meta
type Story = StoryObj<typeof meta>

/** Two buttons share the width. The main one goes last. */
export const TwoButtons: Story = { name: 'Continue or cancel' }

/** A choice that belongs to the button goes next to it. */
export const WithCheckbox: Story = { name: 'Add a choice', args: { leadingContent: <Checkbox label="Don't show it again" /> } }

/** A link for something less important, such as help. */
export const WithLink: Story = {
  name: 'Add a link',
  args: { leadingContent: <LinkButton appearance="neutral" underline="always" onClick={fn()}>Get help</LinkButton> },
}

/** A few words people need before they press the button. */
export const WithNote: Story = {
  name: 'Add a note',
  args: { leadingContent: <><Icon name="information-fill" size={20} />You can change this later.</> },
}
