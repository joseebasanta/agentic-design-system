import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  Alert, Button, Checkbox, Divider, Icon, LinkButton, ProviderAuthButton, TextInput,
} from '@joseebasanta/agentic-design-system'

export type SignInFormProps = {
  /** Check the credentials. Resolve true when they are valid. */
  signIn: (email: string, password: string, remember: boolean) => Promise<boolean>
  /** Start a provider sign-in, for example by redirecting. */
  startProvider: (provider: 'google' | 'apple') => void
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * A complete sign-in form built only from design-system components.
 * - Field errors go on the field (TextInput `error`); a failed sign-in goes in an Alert.
 * - The Alert stays mounted while the form is shown so its message is announced.
 * - One dominant Button; providers below an "or" Divider; "Forgot password?" is a link.
 */
export function SignInForm({ signIn, startProvider }: SignInFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [failed, setFailed] = useState(false)
  const [loading, setLoading] = useState(false)
  const emailInput = useRef<HTMLInputElement>(null)
  const passwordInput = useRef<HTMLInputElement>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (loading) return
    const next = {
      email: emailPattern.test(email.trim()) ? undefined : 'Enter an email address like name@company.com.',
      password: password ? undefined : 'Enter your password.',
    }
    setErrors(next)
    setFailed(false)
    if (next.email) return emailInput.current?.focus()
    if (next.password) return passwordInput.current?.focus()
    setLoading(true)
    try {
      setFailed(!(await signIn(email.trim(), password, remember)))
    } catch {
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-labelledby="sign-in-title"
      style={{ display: 'grid', gap: 'var(--ads-spacing-16)', inlineSize: 'min(100%, 22rem)' }}>
      <h1 id="sign-in-title" className="ads-type-title-h5" style={{ margin: 0 }}>Sign in</h1>
      <div aria-live="assertive">
        {failed && <Alert status="error">Incorrect email or password. Check them and try again.</Alert>}
      </div>
      <TextInput ref={emailInput} label="Email" type="email" autoComplete="email" required
        placeholder="name@company.com" leadingIcon={<Icon name="mail-line" size={20} />}
        value={email} error={errors.email}
        onChange={(event) => { setEmail(event.target.value); setErrors({ ...errors, email: undefined }) }} />
      <TextInput ref={passwordInput} label="Password" type="password" autoComplete="current-password" required
        leadingIcon={<Icon name="lock-line" size={20} />}
        value={password} error={errors.password}
        onChange={(event) => { setPassword(event.target.value); setErrors({ ...errors, password: undefined }) }} />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--ads-spacing-12)', flexWrap: 'wrap' }}>
        <Checkbox label="Remember me" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
        <LinkButton href="#forgot-password" appearance="neutral" underline="interaction" size="small">Forgot password?</LinkButton>
      </div>
      <Button type="submit" fullWidth loading={loading} loadingMessage="Signing you in.">Sign in</Button>
      <Divider variant="text-line">or</Divider>
      <ProviderAuthButton provider="google" fullWidth onClick={() => startProvider('google')}>Continue with Google</ProviderAuthButton>
      <ProviderAuthButton provider="apple" fullWidth onClick={() => startProvider('apple')}>Continue with Apple</ProviderAuthButton>
    </form>
  )
}
