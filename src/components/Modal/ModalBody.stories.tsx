import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Button, ModalBody, ModalFooter, ModalHeader, TextInput } from '@joseebasanta/agentic-design-system'
import { ModalDemo } from './Modal.fixtures'

const meta = {
  title: 'Components/Modal/ModalBody',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-modalbody',
  component: ModalBody,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'layout'],
  parameters: { layout: 'padded', docs: { story: { inline: false, height: '420px' } } },
  argTypes: { children: { control: false } },
  render: (args) => (
    <ModalDemo>
      <ModalHeader title="Invite someone" />
      <ModalBody {...args} />
      <ModalFooter><Button size="small" onClick={fn()}>Send invite</Button></ModalFooter>
    </ModalDemo>
  ),
} satisfies Meta<typeof ModalBody>
export default meta
type Story = StoryObj<typeof meta>

/** The body puts 20 px between its parts, so you do not need a layout around the fields. */
export const Fields: Story = {
  name: 'Stack a few fields',
  args: { children: [<TextInput key="name" label="Name" autoComplete="off" />, <TextInput key="email" label="Email" type="email" autoComplete="off" />] },
}

/** When it does not fit, the body scrolls and the title and buttons stay. If it is always this long, use a page. */
export const LongText: Story = {
  name: 'Scroll long content',
  args: { children: ['one', 'two', 'three'].map((key) => <p key={key}>{'People you invite can see every project in this team, and add files and comments. '.repeat(6)}</p>) },
}
