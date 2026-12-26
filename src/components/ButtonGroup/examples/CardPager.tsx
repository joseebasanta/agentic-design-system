import { useState } from 'react'
import { ButtonGroup, ButtonGroupItem, Icon } from '@joseebasanta/agentic-design-system'

/**
 * Goes through a few cards, one at a time.
 * - Only the arrows show, and screen readers still read "Previous card" and "Next card".
 * - `aria-disabled` at both ends, not `disabled`, so people on a keyboard keep their place.
 */
export function CardPager({ cards }: { cards: string[] }) {
  const [index, setIndex] = useState(0)

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--ads-spacing-12)' }}>
      <ButtonGroup size="x-small" aria-label="Cards">
        <ButtonGroupItem iconOnly leadingIcon={<Icon name="arrow-left-s-line" />}
          aria-disabled={index === 0} onClick={() => setIndex(index - 1)}>Previous card</ButtonGroupItem>
        <ButtonGroupItem iconOnly leadingIcon={<Icon name="arrow-right-s-line" />}
          aria-disabled={index === cards.length - 1} onClick={() => setIndex(index + 1)}>Next card</ButtonGroupItem>
      </ButtonGroup>
      <p aria-live="polite" className="ads-type-paragraph-sm" style={{ margin: 0 }}>
        {cards[index]}, {index + 1} of {cards.length}
      </p>
    </div>
  )
}
