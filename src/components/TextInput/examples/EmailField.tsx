import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Button, Icon, TextInput } from '@joseebasanta/agentic-design-system'

export type EmailFieldProps = {
  /** Called with a valid email address. */
  onSubmit: (email: string) => void
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Validate on submit, not on every keystroke.
 * - Show the error under the field and move focus to it.
 * - Clear the error as soon as the value becomes valid.
 * - noValidate keeps the browser bubble from replacing the design-system error.
 */
export function EmailField({ onSubmit }: EmailFieldProps) {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string>()
  const input = useRef<HTMLInputElement>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!emailPattern.test(email.trim())) {
      setError('Enter an email address like name@company.com.')
      input.current?.focus()
      return
    }
    onSubmit(email.trim())
  }

  return (
    <form onSubmit={handleSubmit} noValidate style={{ display: 'grid', gap: 'var(--ads-spacing-16)' }}>
      <TextInput
        ref={input}
        label="Work email"
        type="email"
        autoComplete="email"
        required
        placeholder="name@company.com"
        leadingIcon={<Icon name="mail-line" size={20} />}
        value={email}
        error={error}
        hint="We'll send you a sign-in link."
        onChange={(event) => {
          setEmail(event.target.value)
          if (error && emailPattern.test(event.target.value.trim())) setError(undefined)
        }}
      />
      <Button type="submit" fullWidth>Continue</Button>
    </form>
  )
}
