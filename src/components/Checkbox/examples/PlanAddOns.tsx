import { useState } from 'react'
import { Badge, CheckboxCard, Icon } from '@joseebasanta/agentic-design-system'

const addOns = [
  { id: 'backups', label: 'Daily backups', price: 5, icon: 'shield-check-line', description: 'Restore any day of the last month.', suggested: true },
  { id: 'analytics', label: 'Analytics', price: 8, icon: 'line-chart-line', description: 'See which pages people visit and leave.' },
  { id: 'support', label: 'Priority support', price: 12, icon: 'headphone-line', description: 'Get an answer within two hours.' },
] as const

/**
 * Add-ons for a plan, any number of them.
 * - A fieldset and legend name the group.
 * - The total is a live region, so screen readers hear it change.
 */
export function PlanAddOns() {
  const [selected, setSelected] = useState<string[]>(['backups'])
  const total = addOns.reduce((sum, addOn) => sum + (selected.includes(addOn.id) ? addOn.price : 0), 0)

  return (
    <fieldset style={{ display: 'grid', gap: 'var(--ads-spacing-12)', maxInlineSize: '24rem', margin: 0, padding: 0, border: 0 }}>
      <legend className="ads-type-label-sm" style={{ marginBlockEnd: 'var(--ads-spacing-12)' }}>Add-ons</legend>
      {addOns.map((addOn) => (
        <CheckboxCard key={addOn.id} name="add-ons" value={addOn.id}
          label={addOn.label} sublabel={`$${addOn.price} / month`} description={addOn.description}
          badge={'suggested' in addOn ? <Badge size="small" color="blue">Popular</Badge> : undefined}
          leadingIcon={<Icon name={addOn.icon} />}
          checked={selected.includes(addOn.id)}
          onChange={(event) => setSelected(event.target.checked
            ? [...selected, addOn.id]
            : selected.filter((id) => id !== addOn.id))} />
      ))}
      <p role="status" className="ads-type-paragraph-sm" style={{ margin: 0 }}>Add-ons total: ${total} / month</p>
    </fieldset>
  )
}
