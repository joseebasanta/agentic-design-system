import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button, Icon, Modal, ModalBody, ModalFooter, ModalHeader, TextInput } from '@joseebasanta/agentic-design-system'

export type VerifyEmailProps = {
  /** Return a rejected promise when the code cannot be sent. */
  onSend: (email: string) => Promise<void>
}

/**
 * Ask for one thing, without leaving the page.
 * - The `<form>` holds the body and the footer, so Enter and the button both send.
 * - `autoFocus` puts people in the field. They came here to type.
 * - A problem stays in the modal, next to the field. A toast would be under it.
 */
export function VerifyEmail({ onSend }: VerifyEmailProps) {
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string>()
  const [sending, setSending] = useState(false)

  async function send(event: FormEvent) {
    event.preventDefault()
    if (sending) return
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError('Enter an email address like name@example.com.')
      return
    }
    setError(undefined)
    setSending(true)
    try {
      await onSend(email)
      setOpen(false)
    } catch {
      setError('We could not send the code. Check your connection and try again.')
    }
    setSending(false)
  }

  return (
    <>
      <Button size="small" aria-haspopup="dialog" onClick={() => { setEmail(''); setError(undefined); setOpen(true) }}>Verify email</Button>
      <Modal open={open} onOpenChange={(next) => { if (!sending) setOpen(next) }}>
        <ModalHeader title="Verify your email" description="We send you a code that works for 10 minutes." leadingIcon={<Icon name="mail-line" />} />
        <form noValidate onSubmit={(event) => void send(event)}>
          <ModalBody>
            <TextInput label="Email" type="email" autoComplete="email" required autoFocus
              value={email} onChange={(event) => setEmail(event.target.value)} error={error} />
          </ModalBody>
          <ModalFooter>
            <Button size="small" appearance="neutral" visualStyle="stroke" disabled={sending} onClick={() => setOpen(false)}>Cancel</Button>
            <Button size="small" type="submit" loading={sending} loadingMessage="Sending">Send code</Button>
          </ModalFooter>
        </form>
      </Modal>
    </>
  )
}
