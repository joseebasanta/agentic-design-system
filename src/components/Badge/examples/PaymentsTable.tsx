import { StatusBadge } from '@joseebasanta/agentic-design-system'
import type { StatusBadgeStatus } from '@joseebasanta/agentic-design-system'

type PaymentState = 'paid' | 'processing' | 'review' | 'failed' | 'refunded' | 'canceled'

export type PaymentsTableProps = {
  payments: { id: string; customer: string; amount: string; state: PaymentState }[]
}

/** One place that turns your data into words and a status, so a state looks the same everywhere. */
const states: Record<PaymentState, { status: StatusBadgeStatus; label: string }> = {
  paid: { status: 'success', label: 'Paid' },
  processing: { status: 'pending', label: 'Processing' },
  review: { status: 'warning', label: 'Needs review' },
  failed: { status: 'error', label: 'Failed' },
  refunded: { status: 'information', label: 'Refunded' },
  canceled: { status: 'disabled', label: 'Canceled' },
}

const cell = {
  padding: 'var(--ads-spacing-12) var(--ads-spacing-16) var(--ads-spacing-12) 0',
  textAlign: 'start',
  borderBlockEnd: '1px solid var(--ads-color-stroke-soft-200)',
} as const

/** Payments with their state. The column has a heading, so the badge only needs one or two words. */
export function PaymentsTable({ payments }: PaymentsTableProps) {
  return (
    <table className="ads-type-paragraph-sm" style={{ borderCollapse: 'collapse', color: 'var(--ads-color-text-strong-950)' }}>
      <thead className="ads-type-label-xs" style={{ color: 'var(--ads-color-text-sub-600)' }}>
        <tr>
          <th scope="col" style={cell}>Customer</th>
          <th scope="col" style={cell}>Amount</th>
          <th scope="col" style={cell}>Status</th>
        </tr>
      </thead>
      <tbody>
        {payments.map(({ id, customer, amount, state }) => (
          <tr key={id}>
            <td style={cell}>{customer}</td>
            <td style={cell}>{amount}</td>
            <td style={cell}><StatusBadge status={states[state].status}>{states[state].label}</StatusBadge></td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
