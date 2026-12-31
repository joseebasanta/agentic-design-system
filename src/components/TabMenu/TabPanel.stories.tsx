import type { Meta, StoryObj } from '@storybook/react-vite'
import { TabMenu, TabMenuItem, TabPanel, Tabs } from '@joseebasanta/agentic-design-system'

const meta = {
  title: 'Components/TabMenu/TabPanel',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-tabpanel',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'actions'],
  component: TabPanel,
  parameters: { layout: 'padded' },
  args: { value: 'details', children: 'Everything about the order.' },
  argTypes: { value: { control: false }, children: { control: 'text' }, ref: { control: false } },
  render: (args) => (
    <Tabs defaultValue="details">
      <TabMenu aria-label="Order">
        <TabMenuItem value="details">Details</TabMenuItem>
        <TabMenuItem value="history">History</TabMenuItem>
      </TabMenu>
      <TabPanel {...args} />
      <TabPanel value="history">What happened with the order.</TabPanel>
    </Tabs>
  ),
} satisfies Meta<typeof TabPanel>
export default meta
type Story = StoryObj<typeof meta>

/** One for each tab, with the same `value`. It has no space or style of its own. */
export const Playground: Story = { tags: ['!manifest'] }
