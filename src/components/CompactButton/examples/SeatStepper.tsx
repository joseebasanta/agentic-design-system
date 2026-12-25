import { useState } from 'react'
import { CompactButton, Icon } from '@joseebasanta/agentic-design-system'

export type SeatStepperProps = {
  min?: number
  max?: number
}

/**
 * A small number stepper.
 * - `aria-disabled` at each limit. With `disabled`, the button would drop keyboard focus as soon as it reached the limit.
 * - `<output>` announces the new number.
 */
export function SeatStepper({ min = 1, max = 5 }: SeatStepperProps) {
  const [seats, setSeats] = useState(min + 1)

  return (
    <div role="group" aria-label="Seats" aria-describedby="seats-hint" style={{ color: 'var(--ads-color-text-strong-950)' }}>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--ads-spacing-8)' }}>
        <CompactButton icon={<Icon name="subtract-line" />} aria-label="Remove a seat"
          aria-disabled={seats === min} onClick={() => setSeats(seats - 1)} />
        <output className="ads-type-label-sm" style={{ minInlineSize: 'var(--ads-spacing-24)', textAlign: 'center' }}>{seats}</output>
        <CompactButton icon={<Icon name="add-line" />} aria-label="Add a seat"
          aria-disabled={seats === max} onClick={() => setSeats(seats + 1)} />
      </div>
      <p id="seats-hint" className="ads-type-paragraph-xs" style={{ margin: 0, marginBlockStart: 'var(--ads-spacing-8)', color: 'var(--ads-color-text-sub-600)' }}>
        From {min} to {max} seats.
      </p>
    </div>
  )
}
