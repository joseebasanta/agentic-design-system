import type { Meta, StoryObj } from '@storybook/react-vite'
import { Tag, TagGroup } from '@joseebasanta/agentic-design-system'

const meta = {
  title: 'Components/Tag/TagGroup',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-taggroup',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'forms'],
  component: TagGroup,
  parameters: { layout: 'padded' },
  args: {
    'aria-label': 'Languages',
    children: ['Arabic', 'English', 'Hindi', 'Japanese', 'Portuguese', 'Spanish'].map((name) => <Tag key={name}>{name}</Tag>),
  },
  argTypes: { 'aria-label': { control: 'text' }, children: { control: false }, ref: { control: false } },
} satisfies Meta<typeof TagGroup>
export default meta
type Story = StoryObj<typeof meta>

/** Put tags in a group, also when there are only two. Screen readers then say what they are, and how many. */
export const Playground: Story = { tags: ['!manifest'] }
