import { ContentLabel, PaymentIcon } from '@joseebasanta/agentic-design-system'
import type { PaymentCategory } from '@joseebasanta/agentic-design-system'

interface UpcomingBillsProps {
  bills: { id: string; category: PaymentCategory; name: string; due: string; amount: string }[]
}

/**
 * Bills to pay. The icon helps people find a bill in the list; the name says what it is.
 */
export function UpcomingBills({ bills }: UpcomingBillsProps) {
  return (
    <ul style={{ display: 'grid', gap: 'var(--ads-spacing-16)', margin: 0, padding: 0, listStyle: 'none', inlineSize: 'min(100%, 22.5rem)' }}>
      {bills.map(({ id, category, name, due, amount }) => (
        <li key={id}>
          <ContentLabel media={<PaymentIcon category={category} />} description={due}
            badge={<span className="ads-type-label-sm" style={{ color: 'var(--ads-color-text-strong-950)' }}>{amount}</span>}>
            {name}
          </ContentLabel>
        </li>
      ))}
    </ul>
  )
}
