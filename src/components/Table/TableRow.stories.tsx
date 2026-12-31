import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from '@joseebasanta/agentic-design-system'
import type { TableRowProps } from '@joseebasanta/agentic-design-system'

function Roles(props: TableRowProps) {
  const [selected, setSelected] = useState(['admin'])
  return (
    <Table aria-label="Roles" size="small" selectedRows={selected} onSelectedRowsChange={setSelected}>
      <TableHeader><TableHeaderCell>Role</TableHeaderCell><TableHeaderCell>People</TableHeaderCell></TableHeader>
      <TableBody>
        <TableRow><TableCell rowHeader>Owner</TableCell><TableCell priority="passive">You cannot remove the owner</TableCell></TableRow>
        <TableRow {...props} />
      </TableBody>
    </Table>
  )
}

const meta = {
  title: 'Components/Table/TableRow',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-tablerow',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'layout'],
  component: TableRow,
  parameters: { layout: 'padded' },
  args: { value: 'admin', children: [<TableCell key="role" rowHeader>Admin</TableCell>, <TableCell key="people">4 people</TableCell>] },
  argTypes: { value: { control: false }, children: { control: false }, ref: { control: false } },
  render: (args) => <Roles {...args} />,
} satisfies Meta<typeof TableRow>
export default meta
type Story = StoryObj<typeof meta>

/** One for each thing in the table. The first row has no `value`, so people cannot select it. */
export const Playground: Story = { tags: ['!manifest'] }
