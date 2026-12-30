import { useState } from 'react'
import { ContentLabel, Slider } from '@joseebasanta/agentic-design-system'

const plans = [
  { size: '1 TB', price: 10 },
  { size: '5 TB', price: 40 },
  { size: '10 TB', price: 70 },
  { size: '25 TB', price: 150 },
  { size: '50 TB', price: 260 },
]

/**
 * A few fixed choices in order, with a text under each stop.
 * - The sizes do not grow by the same amount, so the slider counts the plans: 0, 1, 2…
 * - `formatValue` turns that back into words, also for screen readers.
 */
export function StoragePlan({ onChoose }: { onChoose: (size: string) => void }) {
  const [chosen, setChosen] = useState(1)
  const plan = plans[chosen]!

  return (
    <section style={{
      display: 'grid', gap: 'var(--ads-spacing-12)', boxSizing: 'border-box', inlineSize: 'min(100%, 440px)', padding: 'var(--ads-spacing-16)',
      border: '1px solid var(--ads-color-stroke-soft-200)', borderRadius: 'var(--ads-radius-12)', background: 'var(--ads-color-bg-white-0)',
    }}>
      <ContentLabel description={`${plan.size} for $${plan.price} a month`}>Storage</ContentLabel>
      <Slider aria-label="Storage" valueDisplay="none" min={0} max={plans.length - 1}
        formatValue={(index) => `${plans[index]!.size}, $${plans[index]!.price} a month`}
        marks={plans.map(({ size }, index) => ({ value: index, label: size }))}
        value={chosen} onValueChange={setChosen} onValueCommit={(index) => onChoose(plans[index]!.size)} />
    </section>
  )
}
