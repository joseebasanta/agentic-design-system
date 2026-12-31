import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { Badge, Icon, TabMenu, TabMenuItem } from '@joseebasanta/agentic-design-system'

const meta = {
  title: 'Components/TabMenu/TabMenuItem',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-tabmenuitem',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'actions'],
  component: TabMenuItem,
  parameters: { layout: 'padded' },
  args: { children: 'Profile', href: '#profile', 'aria-current': 'page', leadingIcon: <Icon name="user-line" /> },
  argTypes: {
    children: { control: 'text' }, href: { control: 'text' }, value: { control: 'text' },
    'aria-current': { control: 'inline-radio', options: [undefined, 'page'] },
    leadingIcon: { control: false }, badge: { control: false }, onClick: { control: false }, ref: { control: false },
  },
  render: (args) => (
    <TabMenu aria-label="Settings">
      <TabMenuItem {...args} />
      <TabMenuItem href="#team" leadingIcon={<Icon name="group-line" />}>Team</TabMenuItem>
    </TabMenu>
  ),
} satisfies Meta<typeof TabMenuItem>
export default meta
type Story = StoryObj<typeof meta>

/** Always put it inside TabMenu. It is a link with `href`, and a tab with a `value` inside Tabs. */
export const Playground: Story = { tags: ['!manifest'] }

/** Use `badge` for things people have not seen yet, and say in `aria-label` what the number counts. */
export const New: Story = {
  name: 'Show how many are new',
  parameters: { controls: { disable: true } },
  render: () => (
    <TabMenu orientation="vertical" visualStyle="ghost" title="Inbox" style={{ maxInlineSize: 224 }}>
      <TabMenuItem href="#messages" aria-current="page" leadingIcon={<Icon name="discuss-line" />}>Messages</TabMenuItem>
      <TabMenuItem href="#requests" leadingIcon={<Icon name="group-line" />}
        badge={<Badge size="small" color="red" visualStyle="filled" aria-label="3 new">3</Badge>}>Requests</TabMenuItem>
    </TabMenu>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Requests 3 new' })).toBeVisible()
  },
}
