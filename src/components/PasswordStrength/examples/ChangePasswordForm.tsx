import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Button, ContentLabel, Divider, Icon, PasswordStrength, TextInput } from '@joseebasanta/agentic-design-system'
import type { PasswordRequirement } from '@joseebasanta/agentic-design-system'

interface ChangePasswordFormProps {
  /** Your server checks the current password and the rules again. */
  onChangePassword: (current: string, next: string) => void
}

// The same rules as your server. A long password protects better than a complicated one.
const requirements: PasswordRequirement[] = [
  { label: 'At least 12 characters', test: (value) => value.length >= 12 },
  { label: 'At least 1 number', test: (value) => /\d/.test(value) },
  { label: 'At least 1 uppercase letter', test: (value) => /\p{Lu}/u.test(value) },
]

/**
 * A form for a new password.
 * - The rules are under the new password, not under the field that repeats it.
 * - `aria-describedby` makes screen readers say the rules with the field.
 * - The button always works. What is missing is said on the field, which gets the focus.
 */
export function ChangePasswordForm({ onChangePassword }: ChangePasswordFormProps) {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [errors, setErrors] = useState<{ current?: string; next?: string }>({})
  const currentInput = useRef<HTMLInputElement>(null)
  const nextInput = useRef<HTMLInputElement>(null)

  function submit(event: FormEvent) {
    event.preventDefault()
    const found = {
      current: current ? undefined : 'Enter your current password.',
      next: requirements.every(({ test }) => test(next)) ? undefined : 'This password does not meet every rule below.',
    }
    setErrors(found)
    if (found.current) return currentInput.current?.focus()
    if (found.next) return nextInput.current?.focus()
    onChangePassword(current, next)
  }

  return (
    <form onSubmit={submit} noValidate style={{ display: 'grid', gap: 'var(--ads-spacing-16)', inlineSize: 'min(100%, 22.5rem)' }}>
      <ContentLabel headingLevel={2} leadingIcon={<Icon name="lock-line" />} description="You stay signed in on this device.">
        Change password
      </ContentLabel>
      <Divider />
      <TextInput ref={currentInput} label="Current password" type="password" autoComplete="current-password" required
        value={current} error={errors.current} onChange={(event) => setCurrent(event.target.value)} />
      <div style={{ display: 'grid', gap: 'var(--ads-spacing-4)' }}>
        <TextInput ref={nextInput} label="New password" type="password" autoComplete="new-password" required
          aria-describedby="password-rules" value={next} error={errors.next} onChange={(event) => setNext(event.target.value)} />
        <PasswordStrength id="password-rules" value={next} requirements={requirements} />
      </div>
      <Button type="submit" size="small">Change password</Button>
    </form>
  )
}
