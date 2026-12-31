import { useState } from 'react'
import { Button, StepperDots } from '@joseebasanta/agentic-design-system'

/**
 * A card with a few short messages, one at a time.
 * The dots show where people are, and the buttons move. `aria-live` reads the new message out loud.
 */
export function WhatsNew({ messages, onDone }: { messages: { title: string; text: string }[]; onDone: () => void }) {
  const [index, setIndex] = useState(0)
  const message = messages[index]
  if (!message) return null
  const last = index === messages.length - 1

  return (
    <section aria-label="What's new" style={{ boxSizing: 'border-box', inlineSize: 'min(100%, 360px)', padding: 'var(--ads-spacing-16)', borderRadius: 'var(--ads-radius-16)', border: '1px solid var(--ads-color-stroke-soft-200)', background: 'var(--ads-color-bg-white-0)' }}>
      <div aria-live="polite" style={{ minBlockSize: 88 }}>
        <h2 className="ads-type-label-md" style={{ margin: 0, color: 'var(--ads-color-text-strong-950)' }}>{message.title}</h2>
        <p className="ads-type-paragraph-sm" style={{ marginBlock: 'var(--ads-spacing-4) 0', color: 'var(--ads-color-text-sub-600)' }}>{message.text}</p>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--ads-spacing-12)' }}>
        <StepperDots step={index + 1} stepCount={messages.length} style={{ marginInlineEnd: 'auto' }} />
        {index > 0 && <Button size="small" appearance="neutral" visualStyle="stroke" onClick={() => setIndex(index - 1)}>Back</Button>}
        <Button size="small" onClick={() => (last ? onDone() : setIndex(index + 1))}>{last ? 'Done' : 'Next'}</Button>
      </div>
    </section>
  )
}
