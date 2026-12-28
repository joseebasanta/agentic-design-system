import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { ActivityFeedFilter, Icon } from '@joseebasanta/agentic-design-system'
import './ActivityFeed.stories.css'

const meta = {
  title: 'Components/ActivityFeed/ActivityFeedFilter',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-activityfeedfilter',
  component: ActivityFeedFilter,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'layout'],
  parameters: { layout: 'padded' },
  args: {
    children: 'Files',
    'aria-pressed': false,
    leadingIcon: <Icon name="file-list-2-line" />,
    onClick: fn(),
  },
  argTypes: {
    children: { control: 'text' },
    'aria-pressed': { control: 'boolean' },
    leadingIcon: { control: false },
    onClick: { control: false },
  },
} satisfies Meta<typeof ActivityFeedFilter>
export default meta
type Story = StoryObj<typeof meta>

/**
 * Put two or more in a `<div role="group">` with an `aria-label`, above the feed. Your code keeps
 * one of them on. See `examples/ActivityPanel.tsx` for the whole pattern.
 */
export const OneFilter: Story = {
  name: 'One filter',
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Files', pressed: false })
    await userEvent.click(button)
    await expect(args.onClick).toHaveBeenCalled()
  },
}
