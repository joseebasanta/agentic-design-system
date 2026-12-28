import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Button, RatingInput, TextInput } from '@joseebasanta/agentic-design-system'
import type { RatingValue } from '@joseebasanta/agentic-design-system'

/**
 * A short review: only the rating is required.
 * - Nothing is chosen at the start, so the answer is really theirs.
 * - Sending without a rating shows an error and moves to the first star.
 */
export function WriteReview({ onSend }: { onSend: (review: { rating: RatingValue; title: string }) => void }) {
  const [rating, setRating] = useState<RatingValue | null>(null)
  const [title, setTitle] = useState('')
  const [missing, setMissing] = useState(false)
  const field = useRef<HTMLDivElement>(null)

  function submit(event: FormEvent) {
    event.preventDefault()
    if (rating) return onSend({ rating, title })
    setMissing(true)
    field.current?.querySelector('input')?.focus()
  }

  return (
    <form noValidate onSubmit={submit} style={{ display: 'grid', gap: 'var(--ads-spacing-16)', maxInlineSize: 360 }}>
      <RatingInput ref={field} label="Your rating" required value={rating}
        onValueChange={(next) => { setRating(next); setMissing(false) }}
        error={missing ? 'Choose from 1 to 5 stars.' : undefined} />
      <TextInput label="Title of your review" sublabel="(Optional)" value={title} onChange={(event) => setTitle(event.target.value)} />
      <Button type="submit" size="small">Send review</Button>
    </form>
  )
}
