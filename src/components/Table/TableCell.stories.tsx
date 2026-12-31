import type { Meta, StoryObj } from '@storybook/react-vite'
import { Avatar, StatusBadge, Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from '@joseebasanta/agentic-design-system'
import { tableAligns, tableCellPriorities } from './Table.contract'
import { tableCellDefaults } from './Table.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'

const defaultTables = argTableFromDefaults(tableCellDefaults)

const meta = {
  title: 'Components/Table/TableCell',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-tablecell',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'layout'],
  component: TableCell,
  parameters: { layout: 'padded' },
  args: { children: 'Wei Chen', description: 'wei@example.com', rowHeader: true, media: <Avatar name="Wei Chen" size={40} />, align: tableCellDefaults.align },
  argTypes: {
    rowHeader: { control: 'boolean', table: defaultTables.rowHeader },
    priority: { control: 'inline-radio', options: [undefined, ...tableCellPriorities] },
    align: { control: 'inline-radio', options: tableAligns, table: defaultTables.align },
    children: { control: 'text' }, description: { control: 'text' },
    media: { control: false }, actions: { control: false }, ref: { control: false },
  },
  render: (args) => (
    <Table aria-label="Team members">
      <TableHeader><TableHeaderCell>Name</TableHeaderCell><TableHeaderCell>Status</TableHeaderCell></TableHeader>
      <TableBody>
        <TableRow><TableCell {...args} /><TableCell><StatusBadge status="success">Active</StatusBadge></TableCell></TableRow>
      </TableBody>
    </Table>
  ),
} satisfies Meta<typeof TableCell>
export default meta
type Story = StoryObj<typeof meta>

/** One for each column. The `rowHeader` cell names the row, and screen readers say it with the other cells. */
export const Playground: Story = { tags: ['!manifest'] }
