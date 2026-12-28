import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { DropdownGroup, DropdownItem } from '@joseebasanta/agentic-design-system'
import { DropdownDemo } from './Dropdown.fixtures'

const meta = {
  title: 'Components/Dropdown/DropdownGroup',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-dropdowngroup',
  component: DropdownGroup,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'actions'],
  parameters: { layout: 'padded', docs: { story: { inline: false, height: '280px' } } },
  args: { title: 'Support' },
  argTypes: { title: { control: 'text' }, children: { control: false } },
  render: (args) => (
    <DropdownDemo>
      <DropdownGroup><DropdownItem onClick={fn()}>Settings</DropdownItem></DropdownGroup>
      <DropdownGroup {...args}><DropdownItem onClick={fn()}>Guide</DropdownItem><DropdownItem onClick={fn()}>Help center</DropdownItem></DropdownGroup>
    </DropdownDemo>
  ),
} satisfies Meta<typeof DropdownGroup>
export default meta
type Story = StoryObj<typeof meta>

/** A title, when the items need one to be understood. */
export const WithTitle: Story = { name: 'Name a group' }

/** Without a title, a line separates the group. */
export const WithLine: Story = { name: 'Separate a group', args: { title: undefined } }
