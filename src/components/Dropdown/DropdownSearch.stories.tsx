import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { DropdownItem, DropdownSearch } from '@joseebasanta/agentic-design-system'
import { dropdownSearchDefaults } from './Dropdown.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { DropdownDemo } from './Dropdown.fixtures'

const defaultTables = argTableFromDefaults(dropdownSearchDefaults)

const meta = {
  title: 'Components/Dropdown/DropdownSearch',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-dropdownsearch',
  component: DropdownSearch,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'actions'],
  parameters: { layout: 'padded', docs: { story: { inline: false, height: '300px' } } },
  args: { label: 'Search people', value: '', onChange: fn() },
  argTypes: { label: { control: 'text' }, clearLabel: { control: 'text', table: defaultTables.clearLabel }, value: { control: false }, onChange: { control: false } },
} satisfies Meta<typeof DropdownSearch>
export default meta
type Story = StoryObj<typeof meta>

const people = ['Arthur Taylor', 'Emma Wright', 'James Brown', 'Sophia Williams']

/** Your code filters the items. The menu says when none are left. */
export const FilterItems: Story = {
  name: 'Filter the items',
  render: function Render(args) {
    const [query, setQuery] = useState('')
    return (
      <DropdownDemo search={<DropdownSearch {...args} value={query} onChange={(event) => setQuery(event.target.value)} />}>
        {people.filter((name) => name.toLowerCase().includes(query.toLowerCase())).map((name) => <DropdownItem key={name} onClick={fn()}>{name}</DropdownItem>)}
      </DropdownDemo>
    )
  },
}
