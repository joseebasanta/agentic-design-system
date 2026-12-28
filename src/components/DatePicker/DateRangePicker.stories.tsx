import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { DateRangePicker, DateRangePreset } from '@joseebasanta/agentic-design-system'
import type { DateRangePickerProps } from '@joseebasanta/agentic-design-system'
import { dateRangePickerDefaults } from './DatePicker.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'

const defaultTables = argTableFromDefaults(dateRangePickerDefaults)

function Demo(args: DateRangePickerProps) {
  const [value, setValue] = useState(args.value)
  return <DateRangePicker {...args} value={value} onValueChange={(next) => { setValue(next); args.onValueChange(next) }} />
}

const meta = {
  title: 'Components/DatePicker/DateRangePicker',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-daterangepicker',
  component: DateRangePicker,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'forms'],
  parameters: { layout: 'padded' },
  args: {
    value: { start: '2023-12-18', end: '2024-01-07' },
    onValueChange: fn(),
    inline: true,
    months: dateRangePickerDefaults.months,
    'aria-label': dateRangePickerDefaults['aria-label'],
    today: '2024-01-19',
    weekStart: dateRangePickerDefaults.weekStart,
    locale: dateRangePickerDefaults.locale,
  },
  argTypes: {
    value: { control: false },
    onValueChange: { control: false },
    children: { control: false },
    'aria-label': { control: 'text', table: defaultTables['aria-label'] },
    months: { control: 'inline-radio', options: [1, 2], table: defaultTables.months },
    inline: { control: false, table: defaultTables.inline },
    open: { control: false },
    onOpenChange: { control: false },
    anchor: { control: false },
    instant: { control: false, table: defaultTables.instant },
    isDateDisabled: { control: false },
    markedDates: { control: 'object' },
    weekStart: { control: 'inline-radio', options: ['monday', 'sunday', 'saturday'], table: defaultTables.weekStart },
    locale: { control: 'text', table: defaultTables.locale },
    ...Object.fromEntries((['previousLabel', 'nextLabel', 'cancelLabel', 'applyLabel', 'rangeLabel', 'startLabel', 'endLabel', 'presetsLabel'] as const)
      .map((name) => [name, { control: 'text' as const, table: defaultTables[name] }])),
    ref: { control: false },
  },
  render: (args: DateRangePickerProps) => (
    <Demo {...args}>
      <DateRangePreset start="2024-01-13" end="2024-01-19">Last 7 days</DateRangePreset>
      <DateRangePreset start="2023-12-21" end="2024-01-19">Last 30 days</DateRangePreset>
      <DateRangePreset start="2024-01-01" end="2024-01-19">Month to date</DateRangePreset>
    </Demo>
  ),
} satisfies Meta<typeof DateRangePicker>
export default meta
type Story = StoryObj<typeof meta>

/** Click a first and a last day, or a preset. Clicking again starts a new range. */
export const Playground: Story = { tags: ['!manifest'] }

/** Use one month for short ranges, such as a stay or an event. */
export const OneMonth: Story = {
  name: 'Show one month',
  args: { months: 1 },
  render: (args: DateRangePickerProps) => <Demo {...args} value={{ start: '2024-01-15', end: '2024-01-21' }} />,
}
