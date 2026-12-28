import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Checkbox, FilterGroup, FilterItem, FilterPanel, FilterSection, TextInput } from '@joseebasanta/agentic-design-system'

const meta = {
  title: 'Components/FilterPanel/FilterGroup',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-filtergroup',
  component: FilterGroup,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'forms'],
  parameters: { layout: 'padded' },
  args: { title: 'Direction', children: <><Checkbox label="Money in" /><Checkbox label="Money out" /></> },
  argTypes: { title: { control: 'text' }, children: { control: false } },
  render: (args) => (
    <FilterPanel inline aria-label="Filter transactions" section="amount" onSectionChange={fn()} items={<FilterItem value="amount">Amount</FilterItem>}>
      <FilterSection value="amount" title="Amount">
        <FilterGroup {...args} />
        <FilterGroup title="Limits">
          <TextInput label="At least" />
          <TextInput label="No more than" />
        </FilterGroup>
      </FilterSection>
    </FilterPanel>
  ),
} satisfies Meta<typeof FilterGroup>
export default meta
type Story = StoryObj<typeof meta>

/** Give each group a title when a section has different kinds of choices. */
export const Titles: Story = { name: 'Separate kinds of choices' }
