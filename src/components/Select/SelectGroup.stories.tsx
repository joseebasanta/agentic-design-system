import type { Meta, StoryObj } from '@storybook/react-vite'
import { Select, SelectGroup, SelectOption } from '@joseebasanta/agentic-design-system'
import './Select.stories.css'

const meta = {
  title: 'Components/Select/SelectGroup',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-selectgroup',
  component: SelectGroup,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'forms'],
  parameters: { layout: 'padded' },
  args: { title: 'Europe' },
  argTypes: { title: { control: 'text' }, children: { control: false }, ref: { control: false } },
  render: (args) => (
    <Select label="Country" className="select-story-field">
      <SelectGroup><SelectOption value="us">United States</SelectOption></SelectGroup>
      <SelectGroup {...args}><SelectOption value="fr">France</SelectOption><SelectOption value="de">Germany</SelectOption></SelectGroup>
    </Select>
  ),
} satisfies Meta<typeof SelectGroup>
export default meta
type Story = StoryObj<typeof meta>

/** A title, when the options need one to be understood. */
export const WithTitle: Story = { name: 'Name a group' }

/** Without a title, a line separates the group. */
export const WithLine: Story = { name: 'Separate a group', args: { title: undefined } }
