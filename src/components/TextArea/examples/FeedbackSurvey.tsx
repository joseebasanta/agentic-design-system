import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button, RatingInput, TextArea } from '@joseebasanta/agentic-design-system'
import type { RatingValue } from '@joseebasanta/agentic-design-system'

export type FeedbackSurveyProps = {
  onSubmit: (feedback: { rating: RatingValue; comment: string }) => void
}

/**
 * A rating, and room to say why.
 * - Only the rating is needed. The label of the text says that it is optional.
 * - The hint says who reads it, so people know what they can write.
 */
export function FeedbackSurvey({ onSubmit }: FeedbackSurveyProps) {
  const [rating, setRating] = useState<RatingValue | null>(null)
  const [comment, setComment] = useState('')
  const [tried, setTried] = useState(false)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (rating === null) setTried(true)
    else onSubmit({ rating, comment: comment.trim() })
  }

  return (
    <form onSubmit={submit} noValidate style={{ display: 'grid', gap: 'var(--ads-spacing-16)' }}>
      <RatingInput label="How was your day?" symbol="heart" required value={rating} onValueChange={setRating}
        error={tried && rating === null ? 'Choose from one to five hearts.' : undefined} />
      <TextArea label="What can we do for you?" sublabel="(Optional)" rows={3}
        hint="Only the people team reads this."
        value={comment} onChange={(event) => setComment(event.target.value)} />
      <Button type="submit" fullWidth>Submit</Button>
    </form>
  )
}
