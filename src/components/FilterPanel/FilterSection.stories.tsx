import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Checkbox, FilterGroup, FilterItem, FilterPanel, FilterSearch, FilterSection, Icon, LinkButton } from '@joseebasanta/agentic-design-system'

const meta = {
  title: 'Components/FilterPanel/FilterSection',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-filtersection',
  component: FilterSection,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'forms'],
  parameters: { layout: 'padded' },
  args: {
    value: 'accounts',
    title: 'Accounts',
    leadingIcon: <Icon name="bank-line" />,
    actions: <LinkButton appearance="neutral" onClick={fn()}>Select all</LinkButton>,
    search: <FilterSearch label="Search accounts" value="" onChange={fn()} />,
    children: <FilterGroup aria-label="Accounts"><Checkbox label="Checking" /><Checkbox label="Payroll" /><Checkbox label="Savings" /></FilterGroup>,
  },
  argTypes: { title: { control: 'text' }, value: { control: false }, leadingIcon: { control: false }, actions: { control: false }, search: { control: false }, children: { control: false } },
  render: (args) => (
    <FilterPanel inline aria-label="Filter transactions" section="accounts" onSectionChange={fn()}
      items={<FilterItem value="accounts" leadingIcon={<Icon name="bank-line" />}>Accounts</FilterItem>}>
      <FilterSection {...args} />
    </FilterPanel>
  ),
} satisfies Meta<typeof FilterSection>
export default meta
type Story = StoryObj<typeof meta>

/** The link in the header is for this section only. Add a search field when there are more than about ten choices. */
export const LongList: Story = { name: 'Choose from a long list' }
