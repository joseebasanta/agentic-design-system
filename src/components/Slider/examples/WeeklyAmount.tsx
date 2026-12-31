import { useState } from 'react'
import { Alert, Button, Slider } from '@joseebasanta/agentic-design-system'

const pricePerPromotion = 0.25

/**
 * The number is the most important thing here, so it is big and the slider does not repeat it.
 * - The cost changes while people move the thumb, before they save.
 */
export function WeeklyAmount({ onSave }: { onSave: (amount: number) => void }) {
  const [amount, setAmount] = useState(480)

  return (
    <form onSubmit={(event) => { event.preventDefault(); onSave(amount) }}
      style={{ display: 'grid', gap: 'var(--ads-spacing-16)', inlineSize: 'min(100%, 440px)', color: 'var(--ads-color-text-strong-950)', textAlign: 'center' }}>
      <div>
        <div id="weekly-title" className="ads-type-subheading-xs" style={{ color: 'var(--ads-color-text-sub-600)' }}>Weekly promotions</div>
        <div className="ads-type-title-h2" aria-hidden="true">{amount}</div>
      </div>
      <Slider aria-labelledby="weekly-title" aria-describedby="weekly-cost" valueDisplay="none"
        min={0} max={960} step={20} value={amount} onValueChange={setAmount} />
      <div id="weekly-cost" style={{ textAlign: 'start' }}>
        <Alert status="information" size="x-small">{`${amount} promotions cost $${(amount * pricePerPromotion).toFixed(2)} a week.`}</Alert>
      </div>
      <Button type="submit" fullWidth>Save amount</Button>
    </form>
  )
}
