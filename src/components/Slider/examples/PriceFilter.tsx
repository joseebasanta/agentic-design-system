import { useState } from 'react'
import { RangeSlider } from '@joseebasanta/agentic-design-system'
import type { SliderRange } from '@joseebasanta/agentic-design-system'

const rates = [80, 120, 140, 180, 210, 240, 260, 310, 350, 390, 420, 480]

/**
 * A price filter that searches at once.
 * - The numbers move with the thumbs, but the search runs only when people let go.
 * - The result says how many places are left, so people know before they go too far.
 */
export function PriceFilter({ onSearch }: { onSearch: (price: SliderRange) => void }) {
  const [price, setPrice] = useState<SliderRange>({ start: 150, end: 350 })
  const [searched, setSearched] = useState(price)
  const found = rates.filter((rate) => rate >= searched.start && rate <= searched.end).length

  function search(next: SliderRange) {
    setSearched(next)
    onSearch(next)
  }

  return (
    <div style={{ display: 'grid', gap: 'var(--ads-spacing-12)', inlineSize: 'min(100%, 300px)', color: 'var(--ads-color-text-strong-950)' }}>
      <RangeSlider label="Nightly rate" valueDisplay="tooltip" min={50} max={500} step={10}
        startLabel="Lowest rate" endLabel="Highest rate" formatValue={(rate) => `$${rate}`}
        value={price} onValueChange={setPrice} onValueCommit={search} />
      <p role="status" className="ads-type-paragraph-sm" style={{ margin: 0 }}>{`${found} places to stay`}</p>
    </div>
  )
}
