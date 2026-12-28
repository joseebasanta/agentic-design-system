import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { ActivityFeedComment, LinkButton } from '@joseebasanta/agentic-design-system'
import './ActivityFeed.stories.css'

const onReply = fn()

const meta = {
  title: 'Components/ActivityFeed/ActivityFeedComment',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-activityfeedcomment',
  component: ActivityFeedComment,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'layout'],
  parameters: { layout: 'padded' },
  args: {
    children: 'How are you qualifying enterprise leads?',
    actions: <LinkButton underline="interaction" onClick={onReply}>Reply</LinkButton>,
  },
  argTypes: {
    children: { control: 'text' },
    actions: { control: false },
  },
  render: (args) => <div className="activity-feed-story-row"><ActivityFeedComment {...args} /></div>,
} satisfies Meta<typeof ActivityFeedComment>
export default meta
type Story = StoryObj<typeof meta>

/**
 * Show the words someone wrote, so people can answer without opening the page. Leave out `actions`
 * when they cannot reply.
 */
export const ReplyToAComment: Story = {
  name: 'Reply to a comment',
  play: async ({ canvas, userEvent }) => {
    onReply.mockClear()
    await userEvent.click(canvas.getByRole('button', { name: 'Reply' }))
    await expect(onReply).toHaveBeenCalledTimes(1)
  },
}
