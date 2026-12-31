import type { Meta, StoryObj } from '@storybook/react-vite'
import { Avatar, Badge, Icon, Select, SelectOption } from '@joseebasanta/agentic-design-system'
import { selectOptionDefaults } from './Select.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import './Select.stories.css'

const defaultTables = argTableFromDefaults(selectOptionDefaults)

const meta = {
  title: 'Components/Select/SelectOption',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-selectoption',
  component: SelectOption,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'forms'],
  parameters: { layout: 'padded' },
  args: { value: 'rent', children: 'Rent', leadingIcon: <Icon name="home-4-line" /> },
  argTypes: {
    value: { control: 'text' }, children: { control: 'text' }, sublabel: { control: 'text' }, shortLabel: { control: 'text' },
    disabled: { control: 'boolean', table: defaultTables.disabled },
    leadingIcon: { control: false }, media: { control: false }, badge: { control: false }, ref: { control: false },
  },
  render: (args) => (
    <Select label="Label" defaultValue={args.value} className="select-story-field">
      <SelectOption {...args} />
      <SelectOption value="other">Other</SelectOption>
    </Select>
  ),
} satisfies Meta<typeof SelectOption>
export default meta
type Story = StoryObj<typeof meta>

/** An icon and a text. Use an icon on all options, or on none. */
export const WithIcon: Story = { name: 'With an icon' }

/** A picture and a short muted text, for a person, a country or a company. */
export const Person: Story = {
  name: 'Show a person',
  args: { value: 'james', children: 'James Brown', sublabel: '@james', leadingIcon: undefined, media: <Avatar size={20} name="James Brown" /> },
}

/** A badge, for something new or special. */
export const WithBadge: Story = {
  name: 'With a badge',
  args: { value: 'team', children: 'Team plan', leadingIcon: undefined, badge: <Badge color="green" visualStyle="light">New</Badge> },
}
