import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { FilterSearch } from '@joseebasanta/agentic-design-system'
import { filterSearchDefaults } from './FilterBar.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'

const defaultTables = argTableFromDefaults(filterSearchDefaults)

const meta = {
  title: 'Components/FilterBar/FilterSearch',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-filtersearch',
  component: FilterSearch,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'forms'],
  parameters: { layout: 'padded' },
  args: { label: 'Search transactions', shortcut: '⌘K', value: '', onChange: fn() },
  argTypes: {
    label: { control: 'text' },
    shortcut: { control: 'text' },
    clearLabel: { control: 'text', table: defaultTables.clearLabel },
    value: { control: false },
    onChange: { control: false },
  },
} satisfies Meta<typeof FilterSearch>
export default meta
type Story = StoryObj<typeof meta>

/** Say in the label what people can find. The keys go away while there is text, for the clear button. */
export const Search: Story = {
  name: 'Search a list',
  render: function Render(args) {
    const [query, setQuery] = useState('')
    return <FilterSearch {...args} value={query} onChange={(event) => setQuery(event.target.value)} />
  },
}
