import { useRef, useState } from 'react'
import { LinkButton } from '@joseebasanta/agentic-design-system'

export type ResendLinkActionProps = {
  /** Request a new link. Reject to report failure and allow retry. */
  resend: () => Promise<void>
}

/**
 * An inline action (no href) that runs async work.
 * - Lock with a ref before awaiting; set `loading` so repeated activation is ignored.
 * - The label never changes; progress is announced through `loadingMessage`.
 * - Report the result in a status region and return focus to the action.
 */
export function ResendLinkAction({ resend }: ResendLinkActionProps) {
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState('')
  const inFlight = useRef(false)
  const action = useRef<HTMLButtonElement>(null)

  async function handleResend() {
    if (inFlight.current) return
    inFlight.current = true
    setLoading(true)
    setStatus('')
    try {
      await resend()
      setStatus('A new sign-in link has been sent.')
    } catch {
      setStatus('The link could not be sent. Try again.')
    } finally {
      inFlight.current = false
      setLoading(false)
      action.current?.focus()
    }
  }

  return (
    <>
      <p className="ads-type-paragraph-sm">Check your inbox for your sign-in link.</p>
      <LinkButton ref={action} onClick={handleResend} loading={loading} loadingMessage="Resending your sign-in link.">
        Resend link
      </LinkButton>
      <p role="status" className="ads-type-paragraph-sm">{status}</p>
    </>
  )
}
