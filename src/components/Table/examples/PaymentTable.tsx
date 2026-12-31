import { useState } from 'react'
import { formatDate, Icon, KeyIcon, StatusBadge, Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from '@joseebasanta/agentic-design-system'
import type { IconName, StatusBadgeStatus, TableSort } from '@joseebasanta/agentic-design-system'

export type Payment = {
  id: string
  name: string
  icon: IconName
  method: string
  /** `YYYY-MM-DD`. */
  date: string
  /** Below zero for money that goes out. */
  amount: number
  status: 'Paid' | 'Pending' | 'Failed'
}

type Column = 'name' | 'date' | 'amount'

const badges: Record<Payment['status'], StatusBadgeStatus> = { Paid: 'success', Pending: 'pending', Failed: 'error' }
const money = (amount: number) => amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })

/**
 * Payments that people sort by name, date or amount.
 * - Low rows, because every value is short.
 * - The amounts are at the end, so the digits line up and people can compare them.
 * - Only the columns that are useful to sort by have a button.
 */
export function PaymentTable({ payments }: { payments: Payment[] }) {
  const [sorted, setSorted] = useState<{ column: Column; sort: TableSort }>({ column: 'date', sort: 'descending' })
  const rows = [...payments].sort((a, b) => {
    const order = sorted.column === 'amount' ? a.amount - b.amount : a[sorted.column].localeCompare(b[sorted.column])
    return sorted.sort === 'ascending' ? order : -order
  })
  const sortBy = (column: Column) => ({
    sort: sorted.column === column ? sorted.sort : undefined,
    onSortChange: (sort: TableSort) => setSorted({ column, sort }),
  })

  return (
    <Table aria-label="Payments" size="small" minWidth={640}>
      <TableHeader>
        <TableHeaderCell width="32%" {...sortBy('name')}>To / From</TableHeaderCell>
        <TableHeaderCell>Method</TableHeaderCell>
        <TableHeaderCell {...sortBy('date')}>Date</TableHeaderCell>
        <TableHeaderCell>Status</TableHeaderCell>
        <TableHeaderCell align="end" {...sortBy('amount')}>Amount</TableHeaderCell>
      </TableHeader>
      <TableBody>
        {rows.map(({ id, name, icon, method, date, amount, status }) => (
          <TableRow key={id}>
            <TableCell rowHeader media={<KeyIcon icon={<Icon name={icon} />} size={32} />}>{name}</TableCell>
            <TableCell priority="passive">{method}</TableCell>
            <TableCell priority="passive">{formatDate(date)}</TableCell>
            <TableCell><StatusBadge status={badges[status]}>{status}</StatusBadge></TableCell>
            <TableCell align="end">{money(amount)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
