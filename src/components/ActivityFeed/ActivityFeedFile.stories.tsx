import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { ActivityFeedFile } from '@joseebasanta/agentic-design-system'
import './ActivityFeed.stories.css'

const meta = {
  title: 'Components/ActivityFeed/ActivityFeedFile',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-activityfeedfile',
  component: ActivityFeedFile,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'layout'],
  parameters: { layout: 'padded' },
  args: {
    children: 'apex-report.pdf',
    sublabel: '4 MB',
    href: '/files/apex-report.pdf',
  },
  argTypes: {
    children: { control: 'text' },
    sublabel: { control: 'text' },
    href: { control: 'text' },
    downloadLabel: { control: 'text' },
    onClick: { control: false },
  },
  render: (args) => <div className="activity-feed-story-row"><ActivityFeedFile {...args} /></div>,
} satisfies Meta<typeof ActivityFeedFile>
export default meta
type Story = StoryObj<typeof meta>

/**
 * Pass `href` when the file has an address, or `onClick` when code must fetch it first. Leave out
 * both when people may see the name but not download it.
 */
export const DownloadAFile: Story = {
  name: 'Download a file',
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Download apex-report.pdf' })).toHaveAttribute('href', '/files/apex-report.pdf')
    await expect(canvas.getByText('(4 MB)')).toBeVisible()
  },
}
