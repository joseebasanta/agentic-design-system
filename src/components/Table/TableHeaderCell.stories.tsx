import type { Meta, StoryObj } from '@storybook/react-vite'
import { Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from '@joseebasanta/agentic-design-system'
import { tableAligns, tableSorts } from './Table.contract'
import { tableHeaderCellDefaults } from './Table.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'

const defaultTables = argTableFromDefaults(tableHeaderCellDefaults)

const meta = {
  title: 'Components/Table/TableHeaderCell',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-tableheadercell',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'layout'],
  component: TableHeaderCell,
  parameters: { layout: 'padded' },
  args: { children: 'Amount', align: 'end', sort: 'ascending', labelHidden: tableHeaderCellDefaults.labelHidden, onSortChange: () => {} },
  argTypes: {
    align: { control: 'inline-radio', options: tableAligns, table: defaultTables.align },
    sort: { control: 'inline-radio', options: [undefined, ...tableSorts] },
    labelHidden: { control: 'boolean', table: defaultTables.labelHidden },
    children: { control: 'text' }, width: { control: 'text' }, onSortChange: { control: false }, ref: { control: false },
  },
  render: (args) => (
    <Table aria-label="Invoices" size="small">
      <TableHeader>
        <TableHeaderCell>Invoice</TableHeaderCell>
        <TableHeaderCell {...args} />
      </TableHeader>
      <TableBody>
        <TableRow><TableCell rowHeader>#4170</TableCell><TableCell align={args.align}>$280.35</TableCell></TableRow>
        <TableRow><TableCell rowHeader>#4169</TableCell><TableCell align={args.align}>$1,599.00</TableCell></TableRow>
      </TableBody>
    </Table>
  ),
} satisfies Meta<typeof TableHeaderCell>
export default meta
type Story = StoryObj<typeof meta>

/** One for each column. With `onSortChange` the name is a button, and `sort` says which column is in use. */
export const Playground: Story = { tags: ['!manifest'] }
