import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Badge, FilterItem, FilterPanel, FilterSection, Icon } from '@joseebasanta/agentic-design-system'

const meta = {
  title: 'Components/FilterPanel/FilterItem',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-filteritem',
  component: FilterItem,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'forms'],
  parameters: { layout: 'padded' },
  args: { children: 'Customers', value: 'customers', leadingIcon: <Icon name="user-6-line" />, badge: <Badge size="small">2</Badge> },
  argTypes: { children: { control: 'text' }, value: { control: false }, leadingIcon: { control: false }, badge: { control: false } },
  render: (args) => (
    <FilterPanel inline aria-label="Filter transactions" section="date" onSectionChange={fn()}
      items={<><FilterItem value="date" leadingIcon={<Icon name="calendar-line" />}>Date</FilterItem><FilterItem {...args} /></>}>
      <FilterSection value="date" title="Date" />
      <FilterSection value="customers" title="Customers" />
    </FilterPanel>
  ),
} satisfies Meta<typeof FilterItem>
export default meta
type Story = StoryObj<typeof meta>

/** Name what people filter by. The badge says how many choices are on, also while another filter shows. */
export const ShowWhatIsOn: Story = { name: 'Show where filters are on' }
