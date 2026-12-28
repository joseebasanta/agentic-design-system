import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { ActivityFeedStatus } from '@joseebasanta/agentic-design-system'
import { activityFeedStatuses } from './ActivityFeed.contract'
import './ActivityFeed.stories.css'

const meta = {
  title: 'Components/ActivityFeed/ActivityFeedStatus',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-activityfeedstatus',
  component: ActivityFeedStatus,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'layout'],
  parameters: { layout: 'padded' },
  args: {
    children: '12 tasks completed',
    status: 'success',
  },
  argTypes: {
    children: { control: 'text' },
    status: { control: 'inline-radio', options: activityFeedStatuses },
  },
  render: (args) => <div className="activity-feed-story-row"><ActivityFeedStatus {...args} /></div>,
} satisfies Meta<typeof ActivityFeedStatus>
export default meta
type Story = StoryObj<typeof meta>

/**
 * Say how an activity ended, such as "12 tasks completed" or "2 tasks failed". The words must be
 * enough without the icon. Use `pending` for work that is running or waiting for someone.
 */
export const ShowAResult: Story = {
  name: 'Show a result',
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByText('12 tasks completed')).toBeVisible()
    await expect(canvasElement.querySelector('.ads-icon')).toHaveAttribute('aria-hidden', 'true')
  },
}
