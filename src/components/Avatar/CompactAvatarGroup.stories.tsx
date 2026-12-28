import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { Avatar, CompactAvatarGroup } from '@joseebasanta/agentic-design-system'
import { compactAvatarGroupDefaults } from './Avatar.defaults'
import { compactAvatarGroupSizes, compactAvatarGroupVisualStyles } from './Avatar.contract'
import { people } from './Avatar.fixtures'
import { argTableFromDefaults } from '../../storybook/argTable'
import { SharedReport } from './examples'

const defaultTables = argTableFromDefaults(compactAvatarGroupDefaults)

const meta = {
  title: 'Components/Avatar/CompactAvatarGroup',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-compactavatargroup',
  component: CompactAvatarGroup,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'layout'],
  parameters: { layout: 'padded' },
  args: {
    'aria-label': 'Reviewers',
    children: people.map(({ name, photo, color }) => <Avatar key={name} name={name} src={photo} color={color} />),
    max: compactAvatarGroupDefaults.max,
    size: compactAvatarGroupDefaults.size,
    total: 13,
  },
  argTypes: {
    'aria-label': { control: 'text' },
    children: { control: false },
    max: { control: { type: 'number', min: 1 }, table: defaultTables.max },
    size: { control: 'select', options: compactAvatarGroupSizes, table: defaultTables.size },
    total: { control: 'number' },
    moreLabel: { control: false },
  },
} satisfies Meta<typeof CompactAvatarGroup>
export default meta
type Story = StoryObj<typeof meta>

/** Use `visualStyle="stroke"` on white, and the default `raised` on a colored or gray background. */
export const InAPill: Story = {
  name: 'People in a pill',
  args: { visualStyle: 'stroke' },
  argTypes: { visualStyle: { control: 'inline-radio', options: compactAvatarGroupVisualStyles, table: defaultTables.visualStyle } },
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(4)
    await expect(canvas.getByText('10 more')).toBeInTheDocument()
  },
}

/** Inside a row of an activity feed, under the sentence. Full code: `examples/SharedReport.tsx`. */
export const SharedWithPeople: Story = {
  name: 'Show who a report was shared with',
  parameters: { controls: { disable: true } },
  render: () => <SharedReport author={people[2]} report="Q2 financial report" sharedWith={people.slice(0, 3)} total={7} />,
  play: async ({ canvas }) => {
    const row = canvas.getAllByRole('listitem')[0]
    // Figma's Avatar Group row is 56 px tall.
    await expect(row.getBoundingClientRect().height).toBe(56)
    await expect(canvas.getByRole('list', { name: 'Shared with' })).toHaveTextContent('4 more')
  },
}
