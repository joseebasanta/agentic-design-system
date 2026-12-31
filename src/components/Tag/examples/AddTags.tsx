import { useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { Tag, TagGroup, TextInput } from '@joseebasanta/agentic-design-system'

export interface AddTagsProps {
  initialTags: string[]
  /** The most tags people can add. */
  max?: number
}

/**
 * A field where people type a tag and press Enter.
 * - The number below is a `status`, so screen readers hear that a tag was added or removed.
 * - After the last tag is gone, the focus goes back to the field.
 */
export function AddTags({ initialTags, max = 8 }: AddTagsProps) {
  const [tags, setTags] = useState(initialTags)
  const [text, setText] = useState('')
  const [error, setError] = useState<string>()
  const field = useRef<HTMLInputElement>(null)

  function add(event: KeyboardEvent<HTMLInputElement>) {
    // While people write Japanese or Chinese, Enter only confirms a word.
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
    // Enter would also send the form around the field.
    event.preventDefault()
    const tag = text.trim()
    if (!tag) return
    if (tags.some((other) => other.toLowerCase() === tag.toLowerCase())) return setError(`"${tag}" is already in the list. Type another tag.`)
    if (tags.length >= max) return setError(`You can add ${max} tags. Remove one first.`)
    setTags([...tags, tag])
    setText('')
  }

  function remove(tag: string) {
    const left = tags.filter((other) => other !== tag)
    setTags(left)
    setError(undefined)
    if (left.length === 0) field.current?.focus()
  }

  return (
    <div style={{ display: 'grid', gap: 'var(--ads-spacing-8)' }}>
      <TextInput ref={field} label="Add tags" sublabel={`(max. ${max})`} hint="Press Enter after each tag." error={error}
        value={text} onChange={(event) => { setText(event.target.value); setError(undefined) }} onKeyDown={add} />
      <TagGroup aria-label="Tags">
        {tags.map((tag) => <Tag key={tag} onDismiss={() => remove(tag)}>{tag}</Tag>)}
      </TagGroup>
      <p role="status" className="ads-type-paragraph-xs" style={{ margin: 0, color: 'var(--ads-color-text-sub-600)' }}>
        {tags.length} of {max} tags
      </p>
    </div>
  )
}
