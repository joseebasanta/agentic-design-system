import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { Badge, ContentCard, Icon } from '@joseebasanta/agentic-design-system'
import { Suggestions } from './examples'
import './ContentLabel.stories.css'

const meta = {
  title: 'Components/ContentLabel/ContentCard',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-contentcard',
  component: ContentCard,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'layout'],
  parameters: { layout: 'padded' },
  args: {
    children: 'Weekly reports', description: 'Get your numbers every Monday.', leadingIcon: <Icon name="calendar-line" />,
    badge: <Badge size="small" color="blue" visualStyle="light">New</Badge>, onDismiss: fn(),
  },
  argTypes: {
    children: { control: 'text' }, sublabel: { control: 'text' }, description: { control: 'text' }, dismissLabel: { control: 'text' },
    leadingIcon: { control: false }, media: { control: false }, badge: { control: false },
  },
} satisfies Meta<typeof ContentCard>
export default meta
type Story = StoryObj<typeof meta>

/** Something new, which people can close. Without `onDismiss` there is no close button. */
export const OneCard: Story = {
  name: 'One card',
  render: (args) => <div className="content-label-story-stack"><ContentCard {...args} /></div>,
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Dismiss Weekly reports' }))
    await expect(args.onDismiss).toHaveBeenCalledOnce()
  },
}

const dismiss = fn()

/**
 * Suggestions that people close one by one. The focus goes to the heading, so keyboard users do not
 * lose their place. Full code: `examples/Suggestions.tsx`.
 */
export const CloseOneByOne: Story = {
  name: 'Suggestions people can close',
  parameters: { controls: { disable: true } },
  render: () => <Suggestions onDismiss={dismiss} suggestions={[
    { id: 'reports', title: 'Weekly reports', description: 'Get your numbers every Monday.', icon: 'calendar-line', isNew: true },
    { id: 'invite', title: 'Invite your team', description: 'Plan and review work together.', icon: 'team-line' },
  ]} />,
  play: async ({ canvas, userEvent }) => {
    dismiss.mockClear()
    await userEvent.click(canvas.getByRole('button', { name: 'Dismiss Weekly reports' }))
    await expect(dismiss).toHaveBeenCalledWith('reports')
    await expect(canvas.queryByText('Weekly reports')).toBeNull()
    await expect(canvas.getByRole('heading', { name: 'Suggested for you' })).toHaveFocus()
  },
}
