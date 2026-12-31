import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { TabMenu, TabMenuItem, TabPanel, Tabs } from '@joseebasanta/agentic-design-system'

const meta = {
  title: 'Components/TabMenu/Tabs',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-tabs',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'actions'],
  component: Tabs,
  parameters: { layout: 'padded' },
  args: { defaultValue: 'files' },
  argTypes: {
    defaultValue: { control: false }, value: { control: false }, onValueChange: { control: false }, children: { control: false },
  },
  render: (args) => (
    <Tabs {...args}>
      <TabMenu aria-label="Project">
        <TabMenuItem value="files">Files</TabMenuItem>
        <TabMenuItem value="people">People</TabMenuItem>
      </TabMenu>
      <TabPanel value="files"><p>The files of the project.</p></TabPanel>
      <TabPanel value="people"><p>The people who work on it.</p></TabPanel>
    </Tabs>
  ),
} satisfies Meta<typeof Tabs>
export default meta
type Story = StoryObj<typeof meta>

/** `defaultValue` is enough when your code does not need to know which tab is on. */
export const Playground: Story = { tags: ['!manifest'] }

const requests = [
  { name: 'Annual leave', status: 'open' }, { name: 'New laptop', status: 'closed' }, { name: 'Travel to Lima', status: 'open' },
]

function Requests() {
  const [status, setStatus] = useState('open')
  return (
    <Tabs value={status} onValueChange={setStatus}>
      <TabMenu aria-label="Requests">
        <TabMenuItem value="open">Open</TabMenuItem>
        <TabMenuItem value="closed">Closed</TabMenuItem>
      </TabMenu>
      <TabPanel value={status}>
        <ul>{requests.filter((request) => request.status === status).map(({ name }) => <li key={name}>{name}</li>)}</ul>
      </TabPanel>
    </Tabs>
  )
}

/** Use `value` with `onValueChange` when the tab decides what to load. One TabPanel with the same value is enough. */
export const OneList: Story = {
  name: 'Load a list for each tab',
  parameters: { controls: { disable: true } },
  render: () => <Requests />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getAllByRole('listitem')).toHaveLength(2)
    await userEvent.click(canvas.getByRole('tab', { name: 'Closed' }))
    await expect(canvas.getByRole('tabpanel', { name: 'Closed' })).toHaveTextContent('New laptop')
  },
}
