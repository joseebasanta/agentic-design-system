import { useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { LinkButton, Tag, TagGroup } from '@joseebasanta/agentic-design-system'

export interface ActiveFiltersProps {
  filters: { name: string; count?: number; icon?: ReactNode; picture?: ReactNode }[]
}

/**
 * The filters that are on above a list of orders, with one "x" for each and a button for all.
 * - The heading above names the list of tags.
 * - Without filters, a sentence says what people see now, and takes the focus.
 */
export function ActiveFilters({ filters: initialFilters }: ActiveFiltersProps) {
  const headingId = useId()
  const [filters, setFilters] = useState(initialFilters)
  const message = useRef<HTMLParagraphElement>(null)

  function keep(left: ActiveFiltersProps['filters']) {
    setFilters(left)
    if (left.length === 0) message.current?.focus()
  }

  return (
    <section aria-labelledby={headingId} style={{ display: 'grid', gap: 'var(--ads-spacing-12)', justifyItems: 'start' }}>
      <h3 id={headingId} className="ads-type-label-sm" style={{ margin: 0, color: 'var(--ads-color-text-strong-950)' }}>Active filters</h3>
      <TagGroup aria-labelledby={headingId}>
        {filters.map(({ name, count, icon, picture }) => (
          <Tag key={name} sublabel={count === undefined ? undefined : `(${count})`} leadingIcon={icon} media={picture}
            onDismiss={() => keep(filters.filter((filter) => filter.name !== name))}>
            {name}
          </Tag>
        ))}
      </TagGroup>
      <p ref={message} tabIndex={-1} className="ads-type-paragraph-sm" style={{ margin: 0, outline: 'none', color: 'var(--ads-color-text-sub-600)' }}>
        {filters.length === 0 ? 'No filters. You see all orders.' : `You see orders that match ${filters.length === 1 ? 'this filter' : `all ${filters.length} filters`}.`}
      </p>
      {filters.length > 0 && <LinkButton size="small" onClick={() => keep([])}>Clear all filters</LinkButton>}
    </section>
  )
}
