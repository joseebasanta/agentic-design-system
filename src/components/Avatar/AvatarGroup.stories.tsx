import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { Avatar, AvatarGroup } from '@joseebasanta/agentic-design-system'
import { avatarGroupDefaults } from './Avatar.defaults'
import { avatarSizes } from './Avatar.contract'
import { people } from './Avatar.fixtures'
import { argTableFromDefaults } from '../../storybook/argTable'
import { ProjectMembers } from './examples'

const defaultTables = argTableFromDefaults(avatarGroupDefaults)

const meta = {
  title: 'Components/Avatar/AvatarGroup',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-avatargroup',
  component: AvatarGroup,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'layout'],
  parameters: { layout: 'padded' },
  args: {
    'aria-label': 'Reviewers',
    children: people.map(({ name, photo, color }) => <Avatar key={name} name={name} src={photo} color={color} />),
    max: avatarGroupDefaults.max,
    size: avatarGroupDefaults.size,
    total: 13,
  },
  argTypes: {
    'aria-label': { control: 'text' },
    children: { control: false },
    max: { control: { type: 'number', min: 1 }, table: defaultTables.max },
    size: { control: 'select', options: avatarSizes, table: defaultTables.size },
    total: { control: 'number' },
    moreLabel: { control: false },
  },
} satisfies Meta<typeof AvatarGroup>
export default meta
type Story = StoryObj<typeof meta>

/** `max` avatars, then the rest as a number. `total` is everyone, so you load only the first people. */
export const SeveralPeople: Story = {
  name: 'Several people',
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('list', { name: 'Reviewers' })).toBeVisible()
    await expect(canvas.getAllByRole('listitem')).toHaveLength(5)
    await expect(canvas.getByText('9 more')).toBeInTheDocument()
  },
}

/**
 * Put a link next to the group when people need the full list, because "+9" is not a button.
 * Full code: `examples/ProjectMembers.tsx`.
 */
export const MembersOfAProject: Story = {
  name: 'Show the members of a project',
  parameters: { controls: { disable: true } },
  render: () => <ProjectMembers members={people} total={13} href="#members" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('list', { name: 'Members' })).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'See all 13 members' })).toBeVisible()
  },
}
