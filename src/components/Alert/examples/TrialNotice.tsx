import { useRef, useState } from 'react'
import { Alert, LinkButton } from '@joseebasanta/agentic-design-system'

/**
 * A dismissible notice above page content.
 * - The owner keeps the visible state; Alert has none.
 * - After dismissing, move focus to the page heading so keyboard users are not lost.
 * - Name the close button after what it closes.
 */
export function TrialNotice() {
  const [visible, setVisible] = useState(true)
  const heading = useRef<HTMLHeadingElement>(null)

  return (
    <div style={{ display: 'grid', gap: 'var(--ads-spacing-16)', maxInlineSize: '26rem' }}>
      {visible && (
        <Alert
          status="warning"
          size="large"
          title="Your trial ends in 3 days"
          dismissLabel="Dismiss trial notice"
          onDismiss={() => { setVisible(false); heading.current?.focus() }}
          actions={<LinkButton href="#billing">Upgrade</LinkButton>}
        >
          Upgrade to keep your projects and history.
        </Alert>
      )}
      <h2 ref={heading} tabIndex={-1} className="ads-type-title-h6" style={{ margin: 0 }}>Projects</h2>
    </div>
  )
}
