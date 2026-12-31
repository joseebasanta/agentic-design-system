import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from '@joseebasanta/agentic-design-system'
import type { TableHeaderProps } from '@joseebasanta/agentic-design-system'
import { tableHeaderDefaults } from './Table.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'

function Invoices(props: TableHeaderProps) {
  const [selected, setSelected] = useState<string[]>([])
  return (
    <Table aria-label="Invoices" size="small" selectedRows={selected} onSelectedRowsChange={setSelected}>
      <TableHeader {...props}>
        <TableHeaderCell onSortChange={() => {}}>Invoice</TableHeaderCell>
        <TableHeaderCell align="end">Amount</TableHeaderCell>
      </TableHeader>
      <TableBody>
        <TableRow value="4170"><TableCell rowHeader>#4170</TableCell><TableCell align="end">$280.35</TableCell></TableRow>
        <TableRow value="4169"><TableCell rowHeader>#4169</TableCell><TableCell align="end">$1,599.00</TableCell></TableRow>
      </TableBody>
    </Table>
  )
}

const meta = {
  title: 'Components/Table/TableHeader',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-tableheader',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'layout'],
  component: TableHeader,
  parameters: { layout: 'padded' },
  args: { disabled: tableHeaderDefaults.disabled },
  argTypes: { disabled: { control: 'boolean', table: argTableFromDefaults(tableHeaderDefaults).disabled }, children: { control: false }, ref: { control: false } },
  render: (args) => <Invoices {...args} />,
} satisfies Meta<typeof TableHeader>
export default meta
type Story = StoryObj<typeof meta>

/** The first part of every table. Turn `disabled` on while the rows load: the sort buttons keep the focus. */
export const Playground: Story = { tags: ['!manifest'] }
