import { useId, useState } from 'react'
import { Tag, TagGroup } from '@joseebasanta/agentic-design-system'

export interface TopicFilterProps {
  articles: { title: string; topic: string }[]
}

/**
 * Tags that turn a filter on and off, with how many articles each one has.
 * - `aria-pressed` gives the active look, and tells screen readers that it is on.
 * - With nothing on, all articles show, so the list is never empty by accident.
 */
export function TopicFilter({ articles }: TopicFilterProps) {
  const headingId = useId()
  const [on, setOn] = useState<string[]>([])
  const topics = [...new Set(articles.map(({ topic }) => topic))]
  const shown = on.length === 0 ? articles : articles.filter(({ topic }) => on.includes(topic))

  return (
    <section aria-labelledby={headingId} style={{ display: 'grid', gap: 'var(--ads-spacing-12)' }}>
      <h3 id={headingId} className="ads-type-label-md" style={{ margin: 0, color: 'var(--ads-color-text-strong-950)' }}>Articles</h3>
      <TagGroup aria-label="Filter by topic">
        {topics.map((topic) => (
          <Tag key={topic} sublabel={`(${articles.filter((article) => article.topic === topic).length})`} aria-pressed={on.includes(topic)}
            onClick={() => setOn(on.includes(topic) ? on.filter((other) => other !== topic) : [...on, topic])}>
            {topic}
          </Tag>
        ))}
      </TagGroup>
      <p role="status" className="ads-type-paragraph-sm" style={{ margin: 0, color: 'var(--ads-color-text-sub-600)' }}>
        {shown.length} of {articles.length} articles
      </p>
      <ul className="ads-type-paragraph-sm" style={{ display: 'grid', gap: 'var(--ads-spacing-8)', margin: 0, paddingInlineStart: 'var(--ads-spacing-16)', color: 'var(--ads-color-text-strong-950)' }}>
        {shown.map(({ title }) => <li key={title}>{title}</li>)}
      </ul>
    </section>
  )
}
