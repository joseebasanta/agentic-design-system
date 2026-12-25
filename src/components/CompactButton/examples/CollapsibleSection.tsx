import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import { CompactButton, Icon } from '@joseebasanta/agentic-design-system'

export type CollapsibleSectionProps = {
  title: string
  children: ReactNode
}

/**
 * A section that opens and closes.
 * - `aria-expanded` tells screen readers the state and turns on the active look.
 * - The name stays the section title. "Expanded" or "collapsed" is announced after it.
 */
export function CollapsibleSection({ title, children }: CollapsibleSectionProps) {
  const [open, setOpen] = useState(false)
  const content = useId()

  return (
    <section style={{ inlineSize: 'min(100%, 20rem)', color: 'var(--ads-color-text-strong-950)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--ads-spacing-8)' }}>
        <h3 className="ads-type-label-md" style={{ margin: 0 }}>{title}</h3>
        <CompactButton icon={<Icon name={open ? 'arrow-up-s-line' : 'arrow-down-s-line'} />} aria-label={title}
          visualStyle="stroke" fullRadius aria-expanded={open} aria-controls={content} onClick={() => setOpen(!open)} />
      </div>
      <div id={content} hidden={!open} className="ads-type-paragraph-sm" style={{ paddingBlockStart: 'var(--ads-spacing-8)' }}>
        {children}
      </div>
    </section>
  )
}
