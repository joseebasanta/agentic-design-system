import { useRef, useState } from 'react'
import { Badge, ContentCard, Icon } from '@joseebasanta/agentic-design-system'
import type { IconName } from '@joseebasanta/agentic-design-system'

interface SuggestionsProps {
  suggestions: { id: string; title: string; description: string; icon: IconName; isNew?: boolean }[]
  /** Save it, so the card does not come back. */
  onDismiss: (id: string) => void
}

/**
 * Cards that people can close, one by one.
 * - After closing, the focus goes to the heading. Without this, keyboard users start again at the
 *   top of the page.
 * - The whole section goes away with the last card.
 */
export function Suggestions({ suggestions, onDismiss }: SuggestionsProps) {
  const [closed, setClosed] = useState<string[]>([])
  const heading = useRef<HTMLHeadingElement>(null)
  const open = suggestions.filter(({ id }) => !closed.includes(id))
  if (open.length === 0) return null
  return (
    <section aria-labelledby="suggestions-title" style={{ display: 'grid', gap: 'var(--ads-spacing-12)', inlineSize: 'min(100%, 22.5rem)' }}>
      <h2 ref={heading} id="suggestions-title" tabIndex={-1} className="ads-type-label-md" style={{ margin: 0, outline: 'none' }}>Suggested for you</h2>
      {open.map(({ id, title, description, icon, isNew }) => (
        <ContentCard key={id} headingLevel={3} leadingIcon={<Icon name={icon} />} description={description}
          badge={isNew && <Badge size="small" color="blue" visualStyle="light">New</Badge>}
          onDismiss={() => {
            setClosed([...closed, id])
            onDismiss(id)
            heading.current?.focus()
          }}>
          {title}
        </ContentCard>
      ))}
    </section>
  )
}
