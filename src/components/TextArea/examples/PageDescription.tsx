import { useState } from 'react'
import { CharacterCounter, TextArea, TextInput } from '@joseebasanta/agentic-design-system'

export type PageDescriptionProps = {
  title: string
  description: string
}

/**
 * Limits that are advice: search engines cut off long texts, and nothing breaks.
 * - TextArea has the counter inside. TextInput has none, so a CharacterCounter goes below it.
 * - `aria-describedby` connects them, so screen readers say how much is left.
 */
export function PageDescription({ title: firstTitle, description: firstDescription }: PageDescriptionProps) {
  const [title, setTitle] = useState(firstTitle)
  const [description, setDescription] = useState(firstDescription)

  return (
    <div style={{ display: 'grid', gap: 'var(--ads-spacing-16)' }}>
      <div style={{ display: 'grid', gap: 'var(--ads-spacing-4)' }}>
        <TextInput label="Page title" value={title} onChange={(event) => setTitle(event.target.value)} aria-describedby="page-title-count" />
        <CharacterCounter id="page-title-count" count={title.length} limit={60} style={{ justifySelf: 'end' }} />
      </div>
      <TextArea label="Description" characterLimit={160} rows={4} hint="Search engines show it below the title."
        value={description} onChange={(event) => setDescription(event.target.value)} />
    </div>
  )
}
