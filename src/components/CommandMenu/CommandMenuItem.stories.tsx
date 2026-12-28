import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { Avatar, Badge, CommandMenu, CommandMenuGroup, CommandMenuItem, CommandMenuList, Icon } from '@joseebasanta/agentic-design-system'
import { commandMenuItemDefaults } from './CommandMenu.defaults'
import { directory, Flag, Logo } from './CommandMenu.fixtures'
import { argTableFromDefaults } from '../../storybook/argTable'
import './CommandMenu.stories.css'

const defaultTables = argTableFromDefaults(commandMenuItemDefaults)

const meta = {
  title: 'Components/CommandMenu/CommandMenuItem',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-commandmenuitem',
  component: CommandMenuItem,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'actions'],
  parameters: { layout: 'padded' },
  args: {
    children: 'Sales by region',
    sublabel: '(4)',
    description: '',
    leadingIcon: <Icon name="dashboard-line" />,
    shortcut: '',
    keepOpen: commandMenuItemDefaults.keepOpen,
    onClick: fn(),
  },
  argTypes: {
    children: { control: 'text' },
    sublabel: { control: 'text' },
    description: { control: 'text' },
    shortcut: { control: 'text' },
    keepOpen: { control: 'boolean', table: defaultTables.keepOpen },
    leadingIcon: { control: false },
    media: { control: false },
    badge: { control: false },
    ref: { control: false },
  },
  render: (args) => (
    <CommandMenu inline>
      <CommandMenuList>
        <CommandMenuGroup title="Results">
          <CommandMenuItem {...args} />
          <CommandMenuItem leadingIcon={<Icon name="bank-line" />} onClick={fn()}>Ops / Payroll</CommandMenuItem>
        </CommandMenuGroup>
      </CommandMenuList>
    </CommandMenu>
  ),
} satisfies Meta<typeof CommandMenuItem>
export default meta
type Story = StoryObj<typeof meta>

/** Always put it inside CommandMenuGroup. Write a `description` to see the tall row. */
export const Playground: Story = { tags: ['!manifest'] }

/** Use `media` for faces, logos and flags. The label names them, because pictures are hidden from screen readers. */
export const Pictures: Story = {
  name: 'Show a face, a logo or a flag',
  parameters: { controls: { disable: true } },
  render: () => (
    <CommandMenu inline>
      <CommandMenuList>
        <CommandMenuGroup title="Recent">
          <CommandMenuItem href="#james" media={<Avatar size={20} name="James Brown" src={directory[0].photo} />} sublabel="@james">James Brown</CommandMenuItem>
          <CommandMenuItem href="#music" media={<Logo />}>Music app</CommandMenuItem>
          <CommandMenuItem href="#italy" media={<Flag />}>Italy</CommandMenuItem>
        </CommandMenuGroup>
      </CommandMenuList>
    </CommandMenu>
  ),
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

export const TypeMatrix: Story = {
  name: 'Figma Matrix · types, sizes and states',
  tags: ['test-only', '!manifest'],
  parameters: { controls: { disable: true } },
  render: () => <div className="command-menu-story-matrix">{[undefined, 'Insert description here.'].map((description) => {
    const shared = { description, onClick: fn() }
    return <CommandMenu key={String(description)} inline aria-label={description ? 'Medium' : 'Small'} style={{ maxBlockSize: 'none' }}>
      <CommandMenuList>
        <CommandMenuGroup title={description ? 'Medium (64)' : 'Small (40)'}>
          <CommandMenuItem {...shared}>Label</CommandMenuItem>
          <CommandMenuItem {...shared} media={<Avatar size={description ? 40 : 20} name="James Brown" src={directory[0].photo} bottomStatus="online" />}>Label</CommandMenuItem>
          <CommandMenuItem {...shared} leadingIcon={<Icon name="user-6-line" />}>Label</CommandMenuItem>
          <CommandMenuItem {...shared} media={<Logo />}>Label</CommandMenuItem>
          <CommandMenuItem {...shared} media={<Flag />} sublabel="(Sublabel)">Label</CommandMenuItem>
          <CommandMenuItem {...shared} badge={<Badge>Badge</Badge>}>Label</CommandMenuItem>
          <CommandMenuItem {...shared} badge={<Badge>Badge</Badge>} shortcut="⌘K">Label</CommandMenuItem>
        </CommandMenuGroup>
      </CommandMenuList>
    </CommandMenu>
  })}</div>,
  play: async ({ canvasElement }) => {
    const [small, medium] = canvasElement.querySelectorAll('.ads-command-menu')
    const rows = (menu: Element) => [...menu.querySelectorAll('[role=option]')]
    await expect(rows(small).map((row) => row.getBoundingClientRect().height)).toEqual(Array(7).fill(40))
    await expect(rows(medium).map((row) => row.getBoundingClientRect().height)).toEqual(Array(7).fill(64))
    // Figma: the text starts 12 px in, or after a 20 or 40 px picture and a 12 px gap.
    const starts = (menu: Element) => rows(menu).slice(0, 5).map((row) =>
      row.querySelector('.ads-command-menu-item__text')!.getBoundingClientRect().left - row.getBoundingClientRect().left)
    await expect(starts(small)).toEqual([12, 44, 44, 44, 44])
    await expect(starts(medium)).toEqual([12, 64, 64, 64, 64])
    await expect(medium.querySelector('.ads-command-menu-item__media > svg')!.getBoundingClientRect().width).toBe(24)
  },
}
