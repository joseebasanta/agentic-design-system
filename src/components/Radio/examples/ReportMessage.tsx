import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Button, Radio, RadioGroup } from '@joseebasanta/agentic-design-system'

const reasons = [
  { value: 'spam', label: 'Spam', description: 'Ads or messages nobody asked for.' },
  { value: 'harassment', label: 'Harassment', description: 'Someone is insulted, threatened or not left alone.' },
  { value: 'rules', label: 'Against the rules', description: 'It breaks the rules of this community.' },
]

/**
 * A question that needs an answer.
 * - Nothing is chosen at the start, so the answer is really theirs.
 * - Sending without an answer shows an error and moves to the first option.
 */
export function ReportMessage({ onReport }: { onReport: (reason: string) => void }) {
  const [reason, setReason] = useState('')
  const [missing, setMissing] = useState(false)
  const group = useRef<HTMLDivElement>(null)

  function submit(event: FormEvent) {
    event.preventDefault()
    if (reason) return onReport(reason)
    setMissing(true)
    group.current?.querySelector('input')?.focus()
  }

  return (
    <form noValidate onSubmit={submit} style={{ display: 'grid', justifyItems: 'start', gap: 'var(--ads-spacing-24)' }}>
      <RadioGroup ref={group} label="Why are you reporting this message?" required name="reason"
        value={reason} onValueChange={(next) => { setReason(next); setMissing(false) }}
        error={missing ? 'Choose a reason, so we know what to look at.' : undefined}>
        {reasons.map((option) => <Radio key={option.value} {...option} />)}
      </RadioGroup>
      <Button type="submit" size="small">Report message</Button>
    </form>
  )
}
