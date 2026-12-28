import type { Meta, StoryObj } from '@storybook/react-vite'
import { CommandMenu, CommandMenuGroup, CommandMenuInput, CommandMenuItem, CommandMenuList } from '@joseebasanta/agentic-design-system'
import { commandMenuInputDefaults } from './CommandMenu.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'

const meta = {
  title: 'Components/CommandMenu/CommandMenuInput',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-commandmenuinput',
  component: CommandMenuInput,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'actions'],
  parameters: { layout: 'padded' },
  args: { label: 'Search or jump to', shortcut: '⌘K', dismissLabel: commandMenuInputDefaults.dismissLabel },
  argTypes: {
    label: { control: 'text' },
    placeholder: { control: 'text' },
    shortcut: { control: 'text' },
    dismissLabel: { control: 'text', table: argTableFromDefaults(commandMenuInputDefaults).dismissLabel },
  },
  render: (args) => (
    <CommandMenu inline>
      <CommandMenuInput {...args} />
      <CommandMenuList>
        <CommandMenuGroup title="Pages"><CommandMenuItem href="#cards">Your cards</CommandMenuItem></CommandMenuGroup>
      </CommandMenuList>
    </CommandMenu>
  ),
} satisfies Meta<typeof CommandMenuInput>
export default meta
type Story = StoryObj<typeof meta>

/**
 * Say what people can find: "Search or jump to". Control it with `value` and `onChange`, and filter
 * the items yourself. The close button only shows in a dialog.
 */
export const SearchField: Story = { name: 'Say what people can find' }
