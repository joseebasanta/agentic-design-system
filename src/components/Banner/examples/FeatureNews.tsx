import { useRef, useState } from 'react'
import { Banner, LinkButton } from '@joseebasanta/agentic-design-system'

/**
 * News about a feature, inside a page frame.
 * - The owner keeps the visible state. In a product, also save that the person closed it, so it
 *   does not come back on the next visit.
 * - After closing, move focus to the page heading so keyboard users are not lost.
 * - Name the close button after what it closes.
 */
export function FeatureNews() {
  const [visible, setVisible] = useState(true)
  const heading = useRef<HTMLHeadingElement>(null)

  return (
    <div style={{ display: 'grid', gap: 'var(--ads-spacing-24)' }}>
      {visible && (
        <Banner
          inset
          status="feature"
          title="New: payroll insights"
          dismissLabel="Dismiss payroll insights news"
          onDismiss={() => { setVisible(false); heading.current?.focus() }}
          actions={<LinkButton href="#payroll-insights">Learn more</LinkButton>}
        >
          See what changed since last month.
        </Banner>
      )}
      <h2 ref={heading} tabIndex={-1} className="ads-type-title-h6" style={{ margin: 0 }}>Payroll</h2>
    </div>
  )
}
