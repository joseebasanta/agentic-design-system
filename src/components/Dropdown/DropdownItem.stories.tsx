import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Avatar, Badge, DropdownItem, Icon } from '@joseebasanta/agentic-design-system'
import { dropdownItemDefaults } from './Dropdown.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { DropdownDemo } from './Dropdown.fixtures'

const defaultTables = argTableFromDefaults(dropdownItemDefaults)

const meta = {
  title: 'Components/Dropdown/DropdownItem',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-dropdownitem',
  component: DropdownItem,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'actions'],
  parameters: { layout: 'padded', docs: { story: { inline: false, height: '240px' } } },
  args: { children: 'Settings', onClick: fn(), leadingIcon: <Icon name="settings-2-line" /> },
  argTypes: {
    children: { control: 'text' }, sublabel: { control: 'text' }, description: { control: 'text' }, shortcut: { control: 'text' },
    actionLabel: { control: 'text' }, href: { control: 'text' },
    control: { control: 'inline-radio', options: ['checkbox', 'switch'], table: defaultTables.control },
    disabled: { control: 'boolean', table: defaultTables.disabled },
    checked: { control: false }, leadingIcon: { control: false }, media: { control: false }, badge: { control: false },
    trailingIcon: { control: false }, ref: { control: false },
  },
  render: (args) => <DropdownDemo><DropdownItem {...args} /><DropdownItem onClick={fn()} leadingIcon={<Icon name="logout-box-r-line" />}>Log out</DropdownItem></DropdownDemo>,
} satisfies Meta<typeof DropdownItem>
export default meta
type Story = StoryObj<typeof meta>

/** An icon and a label, for an action or a link. Use an icon on all items of a group, or on none. */
export const Action: Story = { name: 'Do something or go somewhere' }

/** A picture and a description, for a person or an account. */
export const Person: Story = {
  name: 'Show a person',
  args: {
    children: 'James Brown', description: 'james@example.com', href: '#james', onClick: undefined, leadingIcon: undefined,
    media: <Avatar size={40} name="James Brown" />, badge: <Badge color="green" visualStyle="light">Pro</Badge>,
  },
}

/** A setting that works at once. Use the checkbox to pick several things from a list. */
export const Setting: Story = {
  name: 'Switch a setting on or off',
  render: function Render(args) {
    const [dark, setDark] = useState(true)
    return <DropdownDemo><DropdownItem {...args} onClick={undefined} leadingIcon={<Icon name="moon-line" />} control="switch" checked={dark} onCheckedChange={setDark}>Dark mode</DropdownItem></DropdownDemo>
  },
}

/** The word at the end says what the row does. The whole row is the button. */
export const WithActionLabel: Story = {
  name: 'Say what the row does',
  args: { children: 'Account storage', description: '1.2 of 2 GB used', actionLabel: 'Manage', href: '#storage', onClick: undefined, leadingIcon: undefined },
}
