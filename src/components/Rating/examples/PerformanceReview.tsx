import type { FormEvent } from 'react'
import { Button, RatingBar } from '@joseebasanta/agentic-design-system'

const questions = [
  { name: 'quality', label: 'Quality of work' },
  { name: 'communication', label: 'Communication' },
  { name: 'teamwork', label: 'Teamwork' },
]
const names = ['1, not acceptable', '2, poor', '3, satisfactory', '4, good', '5, excellent'] as const

/**
 * Several questions with the same scale, in a plain form.
 * - Every question says which end is good, because people jump between them.
 * - The browser keeps the answers and asks for the missing ones.
 */
export function PerformanceReview({ onSend }: { onSend: (answers: Record<string, number>) => void }) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    onSend(Object.fromEntries(questions.map(({ name }) => [name, Number(data.get(name))])))
  }

  return (
    <form onSubmit={submit} style={{ display: 'grid', gap: 'var(--ads-spacing-24)', maxInlineSize: 400 }}>
      {questions.map((question) => (
        <RatingBar key={question.name} {...question} symbol="number" required optionLabels={names}
          description="1 is not acceptable and 5 is excellent." />
      ))}
      <Button type="submit" size="small">Send review</Button>
    </form>
  )
}
