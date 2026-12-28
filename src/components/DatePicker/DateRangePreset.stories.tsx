import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { DateRangePicker, DateRangePreset } from '@joseebasanta/agentic-design-system'

const meta = {
  title: 'Components/DatePicker/DateRangePreset',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-daterangepreset',
  component: DateRangePreset,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'forms'],
  parameters: { layout: 'padded' },
  args: { children: 'Last 7 days', start: '2024-01-13', end: '2024-01-19' },
  argTypes: { children: { control: 'text' }, start: { control: 'text' }, end: { control: 'text' } },
  render: (args) => (
    <DateRangePicker inline months={1} value={{ start: '2024-01-13', end: '2024-01-19' }} onValueChange={fn()} today="2024-01-19">
      <DateRangePreset {...args} />
      <DateRangePreset start="2024-01-01" end="2024-01-19">Month to date</DateRangePreset>
      <DateRangePreset>All time</DateRangePreset>
    </DateRangePicker>
  ),
} satisfies Meta<typeof DateRangePreset>
export default meta
type Story = StoryObj<typeof meta>

/** Put the shortest period first. The one that matches the chosen days looks active. */
export const QuickPeriods: Story = { name: 'Offer quick periods' }
