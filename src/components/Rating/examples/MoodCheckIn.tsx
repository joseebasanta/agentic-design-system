import { useState } from 'react'
import { Button, RatingBar } from '@joseebasanta/agentic-design-system'
import type { RatingValue } from '@joseebasanta/agentic-design-system'

/**
 * One question of a survey, with room to say why.
 * - People can skip it: the button always works and only changes its text.
 */
export function MoodCheckIn({ onNext }: { onNext: (answer: { mood: RatingValue | null; reason: string }) => void }) {
  const [mood, setMood] = useState<RatingValue | null>(null)
  const [reason, setReason] = useState('')
  const answered = mood !== null || reason !== ''

  return (
    <div style={{ display: 'grid', gap: 'var(--ads-spacing-16)', maxInlineSize: 320 }}>
      <RatingBar label="How would you rate your mood today?" description="Share your mood to help us understand."
        value={mood} onValueChange={setMood}
        comment={{ label: 'Tell us why', value: reason, onChange: (event) => setReason(event.target.value) }} />
      <Button appearance="neutral" visualStyle="stroke" size="small" onClick={() => onNext({ mood, reason })}>
        {answered ? 'Next question' : 'Skip'}
      </Button>
    </div>
  )
}
