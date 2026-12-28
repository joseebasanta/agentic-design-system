import type { Meta, StoryObj } from '@storybook/react-vite'
import { CommandMenu, CommandMenuGroup, CommandMenuItem, CommandMenuList, LinkButton } from '@joseebasanta/agentic-design-system'

const meta = {
  title: 'Components/CommandMenu/CommandMenuGroup',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-commandmenugroup',
  component: CommandMenuGroup,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'actions'],
  parameters: { layout: 'padded' },
  args: {
    title: 'Results (12)',
    actions: <LinkButton size="small" appearance="neutral" underline="interaction" href="#all">See all</LinkButton>,
  },
  argTypes: {
    title: { control: 'text' },
    actions: { control: false },
    children: { control: false },
  },
  render: (args) => (
    <CommandMenu inline>
      <CommandMenuList>
        <CommandMenuGroup {...args}>
          <CommandMenuItem href="#cards">Your cards</CommandMenuItem>
          <CommandMenuItem href="#payroll">Ops / Payroll</CommandMenuItem>
        </CommandMenuGroup>
      </CommandMenuList>
    </CommandMenu>
  ),
} satisfies Meta<typeof CommandMenuGroup>
export default meta
type Story = StoryObj<typeof meta>

/** Show the best few results, the total in the title, and a link to the rest. People reach the link with Tab. */
export const FirstResults: Story = { name: 'Show the first results' }
