import { useId } from 'react'
import { CircularProgressBar } from '@joseebasanta/agentic-design-system'

/**
 * How much of a setup is done, at the top of a page or in a card.
 * The heading names the circle, so screen readers hear "Set up your account, 60%".
 */
export function AccountSetup({ done, total, next }: { done: number; total: number; next?: string }) {
  const title = useId()
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--ads-spacing-16)' }}>
      <CircularProgressBar size={64} value={done} max={total} status={done === total ? 'success' : 'information'} aria-labelledby={title} />
      <div style={{ display: 'grid', gap: 'var(--ads-spacing-4)' }}>
        <h2 id={title} className="ads-type-label-md" style={{ margin: 0, color: 'var(--ads-color-text-strong-950)' }}>Set up your account</h2>
        <p className="ads-type-paragraph-sm" style={{ margin: 0, color: 'var(--ads-color-text-sub-600)' }}>
          {done === total ? 'All steps are done.' : `${done} of ${total} steps are done.${next ? ` Next: ${next}.` : ''}`}
        </p>
      </div>
    </div>
  )
}
