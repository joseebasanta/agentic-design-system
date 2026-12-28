import type { Meta, StoryObj } from '@storybook/react-vite'
import { CommandMenu, CommandMenuInput, CommandMenuList } from '@joseebasanta/agentic-design-system'
import { commandMenuListDefaults } from './CommandMenu.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'

const defaultTables = argTableFromDefaults(commandMenuListDefaults)

const meta = {
  title: 'Components/CommandMenu/CommandMenuList',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-commandmenulist',
  component: CommandMenuList,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'actions'],
  parameters: { layout: 'padded' },
  args: {
    emptyMessage: 'Nothing matches “invoce”. Try a shorter word.',
    loading: commandMenuListDefaults.loading,
    loadingMessage: commandMenuListDefaults.loadingMessage,
  },
  argTypes: {
    children: { control: false },
    emptyMessage: { control: 'text', table: defaultTables.emptyMessage },
    loading: { control: 'boolean', table: defaultTables.loading },
    loadingMessage: { control: 'text', table: defaultTables.loadingMessage },
  },
  render: (args) => (
    <CommandMenu inline>
      <CommandMenuInput label="Search or jump to" defaultValue="invoce" />
      <CommandMenuList {...args} />
    </CommandMenu>
  ),
} satisfies Meta<typeof CommandMenuList>
export default meta
type Story = StoryObj<typeof meta>

/** When nothing matches, say what to try next. Turn on `loading` while your server is still searching. */
export const NothingFound: Story = { name: 'Help when nothing matches' }
