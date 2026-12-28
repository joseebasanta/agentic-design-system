import type { Meta, StoryObj } from '@storybook/react-vite'
import { Icon, ModalBody, ModalHeader } from '@joseebasanta/agentic-design-system'
import { modalStatuses } from './Modal.contract'
import { modalHeaderDefaults } from './Modal.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { ModalDemo } from './Modal.fixtures'

const defaultTables = argTableFromDefaults(modalHeaderDefaults)

const meta = {
  title: 'Components/Modal/ModalHeader',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-modalheader',
  component: ModalHeader,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'layout'],
  parameters: { layout: 'padded', docs: { story: { inline: false, height: '320px' } } },
  args: { title: 'Service fee', description: 'Choose who pays it.' },
  argTypes: {
    title: { control: 'text' },
    description: { control: 'text' },
    status: { control: 'select', options: [undefined, ...modalStatuses] },
    dismissLabel: { control: 'text', table: defaultTables.dismissLabel },
    leadingIcon: { control: false },
  },
  render: (args) => <ModalDemo><ModalHeader {...args} /><ModalBody>Content</ModalBody></ModalDemo>,
} satisfies Meta<typeof ModalHeader>
export default meta
type Story = StoryObj<typeof meta>

/** A title and one short sentence. Leave the description out when the title says enough. */
export const TitleAndDescription: Story = { name: 'Say what the modal is about' }

/** With a description, the icon gets a circle. It is decoration, so the title must make sense without it. */
export const WithIcon: Story = {
  name: 'Add an icon',
  args: { title: 'Integrations', description: 'Connect the tools you use.', leadingIcon: <Icon name="links-line" /> },
}

/** For content about a problem or a result. With only a message and buttons, use `StatusModal`. */
export const WithStatus: Story = {
  name: 'Show a status',
  args: { title: '3 rows could not be imported', description: 'Fix them here, or leave them out.', status: 'warning' },
}
