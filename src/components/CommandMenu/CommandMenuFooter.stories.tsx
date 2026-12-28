import type { Meta, StoryObj } from '@storybook/react-vite'
import { CommandMenu, CommandMenuFooter, CommandMenuGroup, CommandMenuItem, CommandMenuList, LinkButton } from '@joseebasanta/agentic-design-system'
import { commandMenuFooterDefaults } from './CommandMenu.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'

const defaultTables = argTableFromDefaults(commandMenuFooterDefaults)

const meta = {
  title: 'Components/CommandMenu/CommandMenuFooter',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-commandmenufooter',
  component: CommandMenuFooter,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'actions'],
  parameters: { layout: 'padded' },
  args: {
    children: <>Not what you’re looking for? Try the <LinkButton size="small" href="#help">Help Center</LinkButton></>,
    navigateLabel: commandMenuFooterDefaults.navigateLabel,
    selectLabel: commandMenuFooterDefaults.selectLabel,
  },
  argTypes: {
    children: { control: false },
    navigateLabel: { control: 'text', table: defaultTables.navigateLabel },
    selectLabel: { control: 'text', table: defaultTables.selectLabel },
  },
  render: (args) => (
    <CommandMenu inline>
      <CommandMenuList>
        <CommandMenuGroup title="Pages"><CommandMenuItem href="#cards">Your cards</CommandMenuItem></CommandMenuGroup>
      </CommandMenuList>
      <CommandMenuFooter {...args} />
    </CommandMenu>
  ),
} satisfies Meta<typeof CommandMenuFooter>
export default meta
type Story = StoryObj<typeof meta>

/** Teach the keys and offer help. The key hints hide on phones and tablets, which have no arrow keys. */
export const KeysAndHelp: Story = { name: 'Teach the keys and offer help' }
