import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Button, TextArea, TextInput } from '@joseebasanta/agentic-design-system'

export type ComposeMessageProps = {
  /** Who gets it: "Sophia Williams". */
  recipient: string
  onSend: (message: { subject: string; body: string }) => void
}

const limit = 200

/**
 * A message with a limit.
 * - People can paste a long text and then make it shorter. Nothing is cut off.
 * - The length is checked when they send it. The error says how much to remove.
 * - noValidate keeps the browser bubble from replacing the design-system error.
 */
export function ComposeMessage({ recipient, onSend }: ComposeMessageProps) {
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [tried, setTried] = useState(false)
  const message = useRef<HTMLTextAreaElement>(null)

  const extra = body.length - limit
  const problem = body.trim() === '' ? 'Write a message first.'
    : extra > 0 ? `Remove ${extra} ${extra === 1 ? 'character' : 'characters'} to send it.`
      : undefined

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (problem) {
      setTried(true)
      message.current?.focus()
      return
    }
    onSend({ subject: subject.trim(), body: body.trim() })
  }

  return (
    <form onSubmit={send} noValidate style={{ display: 'grid', gap: 'var(--ads-spacing-16)' }}>
      <TextInput label="Subject" sublabel="(Optional)" value={subject} onChange={(event) => setSubject(event.target.value)} />
      <TextArea ref={message} label="Message" required characterLimit={limit}
        placeholder={`What do you want to tell ${recipient}?`}
        error={tried ? problem : undefined}
        value={body} onChange={(event) => setBody(event.target.value)} />
      <Button type="submit" fullWidth>Send message</Button>
    </form>
  )
}
