import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { FancyButton, TextInput } from '@joseebasanta/agentic-design-system'

export type VerifyCodeFormProps = {
  /** Check the code. Resolve true when it is valid; reject when the request fails. */
  verifyCode: (code: string) => Promise<boolean>
}

/**
 * A verification step with one full-width FancyButton.
 * - The ref guard stops every submission path (click, Enter, requestSubmit) while a request runs.
 * - `loading` is set before awaiting, so focus and the button's size and name do not change.
 * - A wrong code goes on the field; the button stays primary and the value is kept for a retry.
 */
export function VerifyCodeForm({ verifyCode }: VerifyCodeFormProps) {
  const inFlight = useRef(false)
  const input = useRef<HTMLInputElement>(null)
  const [code, setCode] = useState('')
  const [error, setError] = useState<string>()
  const [verifying, setVerifying] = useState(false)
  const [status, setStatus] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (inFlight.current) return
    setStatus('')
    if (!code.trim()) {
      setError('Enter the code from your email.')
      input.current?.focus()
      return
    }
    inFlight.current = true
    setError(undefined)
    setVerifying(true)
    try {
      if (await verifyCode(code.trim())) {
        setStatus('Email verified.')
      } else {
        setError('That code is not valid. Check your email and try again.')
        input.current?.focus()
      }
    } catch {
      setError('The code could not be checked. Try again.')
    } finally {
      inFlight.current = false
      setVerifying(false)
    }
  }

  return (
    <form aria-label="Verify your email" onSubmit={handleSubmit} noValidate
      style={{ display: 'grid', gap: 'var(--ads-spacing-16)', inlineSize: 'min(100%, 22rem)' }}>
      <TextInput ref={input} label="Verification code" autoComplete="one-time-code" inputMode="numeric" required
        hint="We sent a 6-digit code to your email." error={error} value={code} readOnly={verifying}
        onChange={(event) => { setCode(event.target.value); setError(undefined) }} />
      <FancyButton type="submit" fullWidth loading={verifying} loadingMessage="Verifying your code.">Verify</FancyButton>
      <p role="status" className="ads-type-paragraph-sm" style={{ margin: 0 }}>{status}</p>
    </form>
  )
}
