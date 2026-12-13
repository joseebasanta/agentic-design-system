import { useEffect, useId, useRef, useState } from 'react'
import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect, fn, waitFor } from 'storybook/test'
import { ProviderAuthButton } from './ProviderAuthButton'
import type { ProviderAuthButtonProps, AuthProvider } from './ProviderAuthButton'
import { providerProfiles } from './ProviderAuthButton.profiles'
import { providerAuthButtonDefaults } from './ProviderAuthButton.defaults'
import { validateProviderAuthButtonProps } from './ProviderAuthButton.contract'
import './ProviderAuthButton.stories.css'

const defaultTables = Object.fromEntries(Object.entries(providerAuthButtonDefaults).map(([name, value]) => [name, {
  defaultValue: { summary: typeof value === 'string' ? `'${value}'` : String(value) },
}]))
const noDefault = { defaultValue: { summary: '—' } }
const providers = Object.keys(providerProfiles) as AuthProvider[]

const meta = {
  title: 'Components/Provider Auth Button',
  component: ProviderAuthButton,
  parameters: { layout: 'padded', a11y: { test: 'error' } },
  args: { provider: 'github', label: 'Sign in with GitHub', onAction: fn() },
  argTypes: {
    provider: { control: 'select', options: providers, table: noDefault },
    label: { control: 'text', table: noDefault },
    behavior: { control: false, table: defaultTables.behavior },
    iconOnly: { control: 'boolean', table: defaultTables.iconOnly },
    fullWidth: { control: 'boolean', table: defaultTables.fullWidth },
    disabled: { control: 'boolean', table: defaultTables.disabled },
    loading: { control: 'boolean', table: defaultTables.loading },
    loadingMessage: { control: 'text', table: noDefault },
    onAction: { control: false, table: noDefault },
    href: { control: false, table: noDefault },
    'aria-describedby': { control: false, table: noDefault },
  },
} satisfies Meta<typeof ProviderAuthButton>
export default meta
type Story = StoryObj<ProviderAuthButtonProps>
const gallery = { controls: { disable: true } }

function PlaygroundExample(args: ProviderAuthButtonProps) {
  const reasonId = useId()
  // These are preview conveniences, not different runtime defaults.
  const label = args.label === 'Sign in with GitHub' ? `Sign in with ${providerProfiles[args.provider].name}` : args.label
  const common = { provider: args.provider, label, iconOnly: args.iconOnly, fullWidth: args.iconOnly ? false : args.fullWidth }
  const lifecycle = args.disabled
    ? { disabled: true as const, loading: false as const, 'aria-describedby': reasonId }
    : { disabled: false as const, loading: args.loading }
  return <div className="provider-story provider-story__form">
    <h2>Use a supported account</h2>
    <ProviderAuthButton {...common} onAction={args.behavior !== 'navigation' ? args.onAction : fn()}
      {...lifecycle} loadingMessage={args.loadingMessage || `Opening ${providerProfiles[args.provider].name} sign-in.`} />
    {args.disabled && <p id={reasonId}>This sign-in method is temporarily unavailable. Choose another method.</p>}
  </div>
}

export const Playground: Story = {
  name: 'Configure a provider entry',
  parameters: { docs: { description: { story: 'Use an explicit provider and accurate localized label. This preview updates the default example label when changing provider, supplies an unavailable explanation, and keeps conflicting controls in a valid configuration. Real callers own these values.' } } },
  render: (args: ProviderAuthButtonProps) => <PlaygroundExample {...args} />,
}

export const ProviderProfiles: Story = {
  name: 'Choose from supported provider profiles',
  parameters: { ...gallery, docs: { description: { story: 'These are the seven available visual profiles, not the enabled provider list for a product. Use a consistent standard treatment and equal target sizes. Google uses its own font and color profile; monochrome marks adapt to Light/Dark. Gray and Slate show inherited neutral themes.' } } },
  render: () => <div className="provider-story__themes">{(['light', 'dark'] as const).flatMap(mode =>
    (['gray', 'slate'] as const).map(neutral => <section key={`${mode}-${neutral}`} data-color-scope="" data-color-mode={mode} data-color-neutral={neutral} className="provider-story">
      <h3>{mode} · {neutral}</h3>
      <div className="provider-story__stack">{providers.map(provider => <ProviderAuthButton key={provider} provider={provider}
        label={`Continue with ${providerProfiles[provider].name}`} onAction={fn()} fullWidth />)}</div>
    </section>))}</div>,
  play: async ({ canvas }: StoryContext<ProviderAuthButtonProps>) => {
    for (const control of canvas.getAllByRole('button')) {
      await expect(control.getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
      await expect(control).toHaveAccessibleName(/Continue with/)
      const mark = control.querySelector('.ads-provider-auth__mark')!
      await expect(mark.getBoundingClientRect().width).toBe(20)
      await expect(mark.getBoundingClientRect().height).toBe(20)
      for (const image of control.querySelectorAll('img')) {
        await waitFor(() => expect(image.complete && image.naturalWidth > 0).toBe(true))
        await expect(image).toHaveAttribute('alt', '')
        if (getComputedStyle(image).display !== 'none') {
          await expect(image.getBoundingClientRect().width).toBeGreaterThan(0)
          await expect(image.getBoundingClientRect().width).toBeLessThanOrEqual(20)
          await expect(image.getBoundingClientRect().height).toBeGreaterThan(0)
          await expect(image.getBoundingClientRect().height).toBeLessThanOrEqual(20)
        }
      }
    }
    const google = canvas.getAllByRole('button', { name: 'Continue with Google' })[0]
    await document.fonts.ready
    await expect(document.fonts.check('500 14px "ADS Google Sans"')).toBe(true)
    await expect(getComputedStyle(google).fontFamily).toContain('ADS Google Sans')
  },
}

function SeparateActionsExample() {
  const emailId = useId()
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [actions, setActions] = useState(0)
  const [submissions, setSubmissions] = useState(0)
  return <form className="provider-story provider-story__form" onSubmit={event => { event.preventDefault(); setSubmissions(n => n + 1) }}>
    <h2>Sign in</h2>
    <ProviderAuthButton ref={buttonRef} provider="github" label="Sign in with GitHub" fullWidth
      onAction={event => { if (buttonRef.current === event.currentTarget) setActions(n => n + 1) }} />
    <label htmlFor={emailId}>Email</label><input id={emailId} type="email" defaultValue="reader@example.test" />
    <p><button className="provider-story__native" type="submit">Continue with email</button></p>
    <p role="status" aria-label="Entry attempts">Provider attempts: {actions}. Email submissions: {submissions}.</p>
  </form>
}

export const ActionSemantics: Story = {
  name: 'Keep provider entry separate from email submission',
  parameters: { ...gallery, docs: { description: { story: 'Choose action for a popup, SDK invocation, or local operation. The native type="button" prevents accidental email-form submission. Enter and Space activate exactly once. Refs point to the actual button.' } } },
  render: () => <SeparateActionsExample />,
  play: async ({ canvas, userEvent }: StoryContext<ProviderAuthButtonProps>) => {
    const button = canvas.getByRole('button', { name: 'Sign in with GitHub' })
    await expect(button.tagName).toBe('BUTTON')
    await expect(button).toHaveAttribute('type', 'button')
    await userEvent.tab()
    await expect(button).toHaveFocus()
    await expect(getComputedStyle(button).outlineStyle).toBe('solid')
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    await expect(canvas.getByRole('status', { name: 'Entry attempts' })).toHaveTextContent('Provider attempts: 2. Email submissions: 0.')
    await userEvent.click(canvas.getByRole('button', { name: 'Continue with email' }))
    await expect(canvas.getByRole('status', { name: 'Entry attempts' })).toHaveTextContent('Email submissions: 1.')
  },
}

const navigate = fn((event: React.MouseEvent<HTMLAnchorElement>) => event.preventDefault())
export const NavigationSemantics: Story = {
  name: 'Follow an authentication-start route',
  args: { behavior: 'navigation', onAction: undefined, href: '/auth/google/start', provider: 'google', label: 'Continue with Google', onClick: navigate },
  parameters: { ...gallery, docs: { description: { story: 'Use navigation when entry follows a real authentication-start route. The route can create fresh authorization state when followed. This story cancels navigation only to keep the sandbox open; no real OAuth request occurs. Do not add controlled loading to a document navigation.' } } },
  render: (args: ProviderAuthButtonProps) => <div className="provider-story"><ProviderAuthButton {...args} /></div>,
  play: async ({ canvas, userEvent }: StoryContext<ProviderAuthButtonProps>) => {
    navigate.mockClear()
    const link = canvas.getByRole('link', { name: 'Continue with Google' })
    await expect(link.tagName).toBe('A')
    await expect(link).toHaveAttribute('href', '/auth/google/start')
    await userEvent.tab()
    await expect(link).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(navigate).toHaveBeenCalledOnce()
    navigate.mockClear()
    await userEvent.keyboard(' ')
    await expect(navigate).not.toHaveBeenCalled()
  },
}

function AuthAttemptExample() {
  const reasonId = useId(), emailId = useId()
  const [active, setActive] = useState<AuthProvider | null>(null)
  const [result, setResult] = useState('')
  const [attempts, setAttempts] = useState(0)
  const lock = useRef(false)
  const origin = useRef<HTMLButtonElement | null>(null)
  const done = useRef<HTMLHeadingElement>(null)
  useEffect(() => { if (result === 'Demo sign-in completed.') done.current?.focus() }, [result])
  function start(provider: AuthProvider, element: HTMLButtonElement) {
    if (lock.current) return
    lock.current = true
    origin.current = element
    setActive(provider)
    setResult('')
    setAttempts(n => n + 1)
  }
  function settle(outcome: 'cancel' | 'failure' | 'success') {
    if (!lock.current) return
    lock.current = false
    setActive(null)
    setResult(outcome === 'cancel' ? 'Sign-in canceled. Choose a method when ready.' : outcome === 'failure'
      ? 'Sign-in could not be completed. Try again or choose another method.' : 'Demo sign-in completed.')
    if (outcome !== 'success') origin.current?.focus()
  }
  return <div className="provider-story">
    <div className="provider-story__form">
      <h2>Sign in to your workspace</h2>
      <label htmlFor={emailId}>Email</label><input id={emailId} type="email" placeholder="you@example.test" />
      <p>Or use a supported account.</p>
      <div className="provider-story__stack">{(['github', 'google'] as const).map(provider => {
        const unavailable = active !== null && active !== provider
        const lifecycle = unavailable
          ? { disabled: true as const, loading: false as const, 'aria-describedby': reasonId }
          : { disabled: false as const, loading: active === provider }
        return <ProviderAuthButton key={provider} provider={provider} label={`Sign in with ${providerProfiles[provider].name}`} fullWidth
          {...lifecycle}
          loadingMessage={`Waiting for ${providerProfiles[provider].name} sign-in.`}
          onAction={event => start(provider, event.currentTarget)} />
      })}</div>
      {active && <p id={reasonId}>Complete or cancel the current sign-in before choosing another method.</p>}
      <p role="status">{result}</p>
      {result === 'Demo sign-in completed.' && <h3 ref={done} tabIndex={-1}>Your workspace is ready</h3>}
    </div>
    <fieldset className="provider-story__outcomes"><legend>Demo outcomes · no external sign-in</legend>
      <p>Attempts started: <output>{attempts}</output></p>
      <div className="provider-story__row">
        <button type="button" disabled={!active} onClick={() => settle('cancel')}>Cancel demo sign-in</button>
        <button type="button" disabled={!active} onClick={() => settle('failure')}>Simulate failure</button>
        <button type="button" disabled={!active} onClick={() => settle('success')}>Simulate success</button>
      </div>
    </fieldset>
  </div>
}

export const PendingAndRecovery: Story = {
  name: 'Keep progress, cancellation, and retry explicit',
  parameters: { ...gallery, docs: { description: { story: 'The owning flow locks one attempt synchronously, controls loading, and makes competing methods unavailable with a reason. Cancel or fail the demo to retain email input and restore focus; success moves to the new context. The button never retries or switches providers automatically.' } } },
  render: () => <AuthAttemptExample />,
  play: async ({ canvas, userEvent }: StoryContext<ProviderAuthButtonProps>) => {
    const email = canvas.getByRole('textbox', { name: 'Email' })
    await userEvent.type(email, 'reader@example.test')
    const github = canvas.getByRole('button', { name: 'Sign in with GitHub' })
    const google = canvas.getByRole('button', { name: 'Sign in with Google' })
    const before = github.getBoundingClientRect()
    await userEvent.dblClick(github)
    await expect(canvas.getByText('Attempts started:')).toHaveTextContent('1')
    await expect(github).toHaveFocus()
    await expect(github).toHaveAttribute('aria-busy', 'true')
    await expect(github).not.toBeDisabled()
    await expect(google).toBeDisabled()
    await expect(google).toHaveAccessibleDescription('Complete or cancel the current sign-in before choosing another method.')
    await expect(canvas.getByText('Waiting for GitHub sign-in.')).toBeInTheDocument()
    await userEvent.keyboard('{Enter} ')
    await expect(canvas.getByText('Attempts started:')).toHaveTextContent('1')
    await expect(github.getBoundingClientRect().width).toBe(before.width)
    await expect(github.getBoundingClientRect().height).toBe(before.height)
    await userEvent.click(canvas.getByRole('button', { name: 'Cancel demo sign-in' }))
    await expect(github).toHaveFocus()
    await expect(email).toHaveValue('reader@example.test')
    await expect(github).not.toHaveAttribute('aria-busy')
    await expect(google).not.toBeDisabled()
    await userEvent.click(github)
    await userEvent.click(canvas.getByRole('button', { name: 'Simulate failure' }))
    await expect(github).toHaveFocus()
    await expect(canvas.getByText('Sign-in could not be completed. Try again or choose another method.')).toBeInTheDocument()
    await userEvent.click(google)
    await userEvent.click(canvas.getByRole('button', { name: 'Simulate success' }))
    await expect(canvas.getByRole('heading', { name: 'Your workspace is ready' })).toHaveFocus()
    await expect(canvas.getByText('Attempts started:')).toHaveTextContent('3')
  },
}

const unavailableAction = fn(), unavailableLink = fn()
function UnavailableExample() {
  const id = useId()
  return <div className="provider-story provider-story__stack">
    <ProviderAuthButton provider="github" label="Sign in with GitHub" disabled aria-describedby={id} onAction={unavailableAction} />
    <ProviderAuthButton provider="github" label="Continue with GitHub" behavior="navigation" href="/auth/github/start" disabled aria-describedby={id} onClick={unavailableLink} />
    <p id={id}>GitHub sign-in is temporarily unavailable. Use Google or email instead.</p>
    <ProviderAuthButton provider="google" label="Continue with Google" onAction={fn()} />
  </div>
}
export const UnavailableMethod: Story = {
  name: 'Explain an unavailable method',
  parameters: { ...gallery, docs: { description: { story: 'Use disabled for a method that cannot start. Keep a visible reason and an alternative. A disabled link removes href, so browser menus and modified clicks cannot follow it. Pending attempts use loading instead.' } } },
  render: () => <UnavailableExample />,
  play: async ({ canvas, userEvent }: StoryContext<ProviderAuthButtonProps>) => {
    unavailableAction.mockClear(); unavailableLink.mockClear()
    const button = canvas.getByRole('button', { name: 'Sign in with GitHub' })
    const link = canvas.getByRole('link', { name: 'Continue with GitHub' })
    await expect(button).toBeDisabled()
    await expect(link).not.toHaveAttribute('href')
    await expect(link).toHaveAttribute('tabindex', '-1')
    await expect(link).toHaveAccessibleDescription('GitHub sign-in is temporarily unavailable. Use Google or email instead.')
    await userEvent.click(button); await userEvent.click(link)
    for (const type of ['click', 'auxclick']) link.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, ctrlKey: true }))
    link.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))
    await expect(unavailableAction).not.toHaveBeenCalled()
    await expect(unavailableLink).not.toHaveBeenCalled()
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Continue with Google' })).toHaveFocus()
  },
}

function IconOnlyExample() {
  return <div className="provider-story provider-story__form">
    <h2>Sign in</h2>
    <ProviderAuthButton provider="google" label="Continue with Google" onAction={fn()} fullWidth />
    <fieldset className="provider-story__compact"><legend>Additional sign-in methods</legend>
      <div className="provider-story__row">{(['github', 'apple', 'x'] as const).map(provider =>
        <ProviderAuthButton key={provider} provider={provider} label={`Sign in with ${providerProfiles[provider].name}`} iconOnly onAction={fn()} />)}</div>
    </fieldset>
  </div>
}
export const SupplementaryIcons: Story = {
  name: 'Offer supplementary compact methods',
  parameters: { ...gallery, docs: { description: { story: 'Reserve icon-only controls for supplementary choices within a visibly labeled group. Keep the primary method labeled. Each compact control has a complete accessible name and a hover/focus tooltip that stays hoverable and dismisses with Escape.' } } },
  render: () => <IconOnlyExample />,
  play: async ({ canvas, userEvent }: StoryContext<ProviderAuthButtonProps>) => {
    const icon = canvas.getByRole('button', { name: 'Sign in with GitHub' })
    await expect(icon.getBoundingClientRect().width).toBe(44)
    await expect(icon.getBoundingClientRect().height).toBe(44)
    await userEvent.tab(); await userEvent.tab()
    await expect(icon).toHaveFocus()
    await expect(canvas.getByRole('tooltip')).toHaveTextContent('Sign in with GitHub')
    await userEvent.keyboard('{Escape}')
    await expect(canvas.queryByRole('tooltip')).not.toBeInTheDocument()
    await expect(icon).toHaveFocus()
    await userEvent.tab(); await userEvent.tab({ shift: true })
    const tooltip = canvas.getByRole('tooltip')
    await userEvent.hover(tooltip)
    await expect(tooltip).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    await expect(canvas.queryByRole('tooltip')).not.toBeInTheDocument()
    const primary = canvas.getByRole('button', { name: 'Continue with Google' })
    primary.focus()
    await userEvent.hover(icon)
    await expect(canvas.getByRole('tooltip')).toHaveTextContent('Sign in with GitHub')
    await userEvent.keyboard('{Escape}')
    await expect(canvas.queryByRole('tooltip')).not.toBeInTheDocument()
    await expect(primary).toHaveFocus()
    icon.focus()
    await userEvent.unhover(icon)
    await expect(canvas.getByRole('tooltip')).toHaveTextContent('Sign in with GitHub')
  },
}

function StatesExample() {
  const reason = useId()
  return <div className="provider-story"><div className="provider-story__states">{[
    { name: 'Ready', className: '', disabled: false, loading: false },
    { name: 'Hover', className: 'provider-preview-hover', disabled: false, loading: false },
    { name: 'Pressed', className: 'provider-preview-active', disabled: false, loading: false },
    { name: 'Keyboard focus', className: 'provider-preview-focus', disabled: false, loading: false },
    { name: 'Unavailable', className: '', disabled: true, loading: false },
    { name: 'Pending', className: '', disabled: false, loading: true },
    { name: 'Focus and pending', className: 'provider-preview-focus', disabled: false, loading: true },
  ].map(state => <figure key={state.name} className={state.className}><figcaption>{state.name}</figcaption>
    <ProviderAuthButton provider="github" label="Sign in with GitHub" onAction={fn()}
      {...(state.disabled ? { disabled: true as const, loading: false as const, 'aria-describedby': reason }
        : { disabled: false as const, loading: state.loading })} loadingMessage="Opening GitHub sign-in." />
  </figure>)}</div><p id={reason}>GitHub sign-in is temporarily unavailable. Choose another method.</p></div>
}
export const InteractionStates: Story = {
  name: 'Communicate interaction without changing meaning',
  parameters: { ...gallery, pseudo: { hover: '.provider-preview-hover .ads-provider-auth', active: '.provider-preview-active .ads-provider-auth', focusVisible: '.provider-preview-focus .ads-provider-auth' }, docs: { description: { story: 'Focus stays visible during pending. Pressed is momentary feedback, not selection. Errors and success belong to the owning flow; there is no red provider or selected provider variant. Storybook alone forces the preview interaction states.' } } },
  render: () => <StatesExample />,
}

export const CompleteLabels: Story = {
  name: 'Keep complete labels in narrow and RTL layouts',
  parameters: { ...gallery, docs: { description: { story: 'Allow labels to wrap and height to grow. Keep provider spelling and full meaning, logical spacing in RTL, and the same target size. Never truncate labels, shrink the font, or automatically replace them with icons on mobile.' } } },
  render: () => <div className="provider-story provider-story__responsive">
    <section lang="de"><ProviderAuthButton provider="github" label="Mit Ihrem bestehenden GitHub-Konto bei diesem Arbeitsbereich anmelden" onAction={fn()} fullWidth /></section>
    <section dir="rtl" lang="ar"><ProviderAuthButton provider="google" label="متابعة تسجيل الدخول باستخدام حساب Google" onAction={fn()} fullWidth /></section>
  </div>,
  play: async ({ canvas }: StoryContext<ProviderAuthButtonProps>) => {
    for (const button of canvas.getAllByRole('button')) {
      await expect(button.getBoundingClientRect().width).toBeLessThanOrEqual(320)
      await expect(button.scrollWidth).toBeLessThanOrEqual(button.clientWidth)
      await expect(button.getBoundingClientRect().height).toBeGreaterThan(44)
      await expect(getComputedStyle(button).fontSize).toBe('14px')
      await expect(button.querySelector('.ads-provider-auth__label')).toBeVisible()
    }
  },
}

export const ContractChecks: Story = {
  name: 'Reject ambiguous configurations',
  parameters: { ...gallery, docs: { description: { story: 'The public API protects identity, names, semantics, and lifecycle. Typed contracts and runtime checks reject conflicting behavior, placeholder destinations, unnamed controls, unavailable methods without an explanation, and unsupported visual overrides.' } } },
  render: () => <div className="provider-story"><ProviderAuthButton provider="github" label="Sign in with GitHub" onAction={fn()} /><p>Use the documented contract to keep provider entry predictable.</p></div>,
  play: async () => {
    const base = { provider: 'github', label: 'Sign in with GitHub', onAction: fn() }
    for (const bad of [
      { ...base, provider: undefined }, { ...base, provider: 'custom' }, { ...base, label: '' },
      { ...base, label: 'Login with Brand' }, { ...base, label: 'GitHub' }, { ...base, href: '/auth/start' },
      { ...base, onAction: undefined }, { ...base, onClick: fn() }, { ...base, behavior: 'menu' },
      { ...base, disabled: true }, { ...base, disabled: true, loading: true, 'aria-describedby': 'reason' },
      { ...base, loading: true }, { ...base, iconOnly: true, fullWidth: true },
      { ...base, appearance: 'filled' }, { ...base, children: 'Other action' }, { ...base, 'aria-label': 'Other name' },
      { provider: 'github', label: 'Sign in with GitHub', behavior: 'navigation', href: '#' },
      { provider: 'github', label: 'Sign in with GitHub', behavior: 'navigation', href: 'javascript:alert(1)' },
      { provider: 'github', label: 'Sign in with GitHub', behavior: 'navigation', href: '/auth/start', loading: false },
    ]) await expect(() => validateProviderAuthButtonProps(bad)).toThrow()
  },
}

export const CaptureCancellation: Story = {
  name: 'Let the owning flow cancel activation',
  parameters: { ...gallery, docs: { description: { story: 'Native capture handlers can cancel an action before onAction runs. Use this for an actual flow prerequisite; do not replace the provider label or silently start a different provider.' } } },
  render: () => <CancelBeforeStart />,
  play: async ({ canvas, userEvent }: StoryContext<ProviderAuthButtonProps>) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Sign in with GitHub' }))
    await expect(canvas.getByRole('status', { name: 'Prerequisite result' })).toHaveTextContent('The demo prerequisite canceled activation.')
  },
}
function CancelBeforeStart() {
  const [status, setStatus] = useState('')
  return <div className="provider-story"><ProviderAuthButton provider="github" label="Sign in with GitHub"
    onClickCapture={event => { event.preventDefault(); setStatus('The demo prerequisite canceled activation.') }}
    onAction={() => setStatus('Unexpected activation.')} /><p role="status" aria-label="Prerequisite result">{status}</p></div>
}
