import { useState } from 'react'
import { Badge, Icon, RadioCard, RadioGroup } from '@joseebasanta/agentic-design-system'

const plans = [
  { value: 'starter', label: 'Starter', price: 0, icon: 'user-6-line', description: 'One person and three projects.' },
  { value: 'team', label: 'Team', price: 12, icon: 'team-line', description: 'Up to 20 people and all projects.', popular: true },
  { value: 'company', label: 'Company', price: 30, icon: 'building-line', description: 'No limits, and help by phone.' },
] as const

/**
 * Plans to compare. Every card has a price and one sentence, in the same order.
 * - The badge helps people decide, but they start on the plan they have now.
 * - The price below is a live region, so screen readers hear it change.
 */
export function ChoosePlan({ current = 'starter' }: { current?: string }) {
  const [plan, setPlan] = useState(current)
  const price = plans.find(({ value }) => value === plan)?.price ?? 0

  return (
    <div style={{ display: 'grid', gap: 'var(--ads-spacing-16)', inlineSize: 'min(100%, 24rem)' }}>
      <RadioGroup label="Plan" name="plan" value={plan} onValueChange={setPlan}>
        {plans.map((option) => (
          <RadioCard key={option.value} value={option.value} label={option.label}
            sublabel={option.price ? `$${option.price} / month` : 'Free'} description={option.description}
            badge={'popular' in option ? <Badge size="small" color="blue">Popular</Badge> : undefined}
            leadingIcon={<Icon name={option.icon} />} />
        ))}
      </RadioGroup>
      <p role="status" className="ads-type-paragraph-sm" style={{ margin: 0 }}>You pay ${price} each month.</p>
    </div>
  )
}
