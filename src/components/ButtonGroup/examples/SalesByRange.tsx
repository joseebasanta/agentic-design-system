import { useState } from 'react'
import { ButtonGroup, ButtonGroupItem } from '@joseebasanta/agentic-design-system'

const ranges = [
  { id: '1D', total: '$1,240', period: 'today' },
  { id: '1W', total: '$8,905', period: 'in the last week' },
  { id: '1M', total: '$36,410', period: 'in the last month' },
  { id: '3M', total: '$102,780', period: 'in the last 3 months' },
  { id: '1Y', total: '$418,300', period: 'in the last year' },
]

/**
 * A sales card where people pick one time range.
 * - Exactly one button has `aria-pressed={true}`. Your state decides which one.
 * - Clicking the active one again keeps it on, because a range is always needed.
 * - `fullWidth` gives every range the same width.
 */
export function SalesByRange() {
  const [selected, setSelected] = useState('1W')
  const range = ranges.find((option) => option.id === selected)!

  return (
    <section aria-labelledby="sales-title" style={{ display: 'grid', gap: 'var(--ads-spacing-16)', maxInlineSize: 352 }}>
      <h2 id="sales-title" className="ads-type-label-md" style={{ margin: 0 }}>Total sales</h2>
      <ButtonGroup size="2x-small" fullWidth aria-label="Time range">
        {ranges.map(({ id }) => (
          <ButtonGroupItem key={id} aria-pressed={id === selected} onClick={() => setSelected(id)}>{id}</ButtonGroupItem>
        ))}
      </ButtonGroup>
      <p aria-live="polite" className="ads-type-paragraph-sm" style={{ margin: 0 }}>
        <strong>{range.total}</strong> {range.period}
      </p>
    </section>
  )
}
