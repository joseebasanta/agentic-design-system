import { useEffect, useId, useRef, useState } from 'react'
import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect, fn, waitFor } from 'storybook/test'
import { ProviderAuthButton } from '@joseebasanta/agentic-design-system'
import type { ProviderAuthButtonProps, AuthProvider } from '@joseebasanta/agentic-design-system'
import { providerProfiles } from './ProviderAuthButton.profiles'
import { providerAuthButtonDefaults } from './ProviderAuthButton.defaults'
import { getProviderAuthButtonIssues } from './ProviderAuthButton.contract'
import { argTableFromDefaults } from '../../storybook/argTable'
import './ProviderAuthButton.stories.css'

const defaultTables = argTableFromDefaults(providerAuthButtonDefaults)
const noDefault = defaultTables.none
const providers = Object.keys(providerProfiles) as AuthProvider[]

const meta = {
  title: 'Components/ProviderAuthButton',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['stable', 'actions'],
  component: ProviderAuthButton,
  parameters: { layout: 'padded' },
  args: { provider: 'github', children: 'Sign in with GitHub', onClick: fn() },
  argTypes: {
    provider: { control: 'select', options: providers, table: noDefault },
    children: { control: 'text', table: noDefault },
    iconOnly: { control: 'boolean', table: defaultTables.iconOnly },
    fullWidth: { control: 'boolean', table: defaultTables.fullWidth },
    disabled: { control: 'boolean', table: defaultTables.disabled },
    loading: { control: 'boolean', table: defaultTables.loading, description: 'Actions only. Controlled progress: keeps focus, name and size and blocks repeated activation. Set it before awaiting work and clear it after the result.' },
    loadingMessage: { control: 'text', table: noDefault, description: 'Actions only. Required with loading: a localized stage message such as "Opening GitHub sign-in."' },
    onClick: {
      control: false, table: noDefault,
      // react-docgen drops descriptions for props whose type differs across the action/link union.
      description: 'Action: required without href, for a popup, SDK call or other in-page start. Renders type="button", so it never submits the email form. Link: optional observer of the navigation click.',
    },
    href: { control: false, table: noDefault, description: 'Navigation: an HTTP(S) authentication-start route such as "/auth/google/start". Its presence renders an anchor. Placeholder or unsafe destinations render as unavailable.' },
    'aria-describedby': { control: false, table: noDefault },
  },
} satisfies Meta<typeof ProviderAuthButton>
export default meta
type Story = StoryObj<ProviderAuthButtonProps>
const gallery = { controls: { disable: true } }

function PlaygroundExample(args: ProviderAuthButtonProps) {
  const reasonId = useId()
  // These are preview conveniences, not different runtime defaults.
  const label = args.children === 'Sign in with GitHub' ? `Sign in with ${providerProfiles[args.provider].name}` : args.children
  const common = { provider: args.provider, children: label, iconOnly: args.iconOnly, fullWidth: args.iconOnly ? false : args.fullWidth }
  const lifecycle = args.disabled
    ? { disabled: true as const, loading: false as const, 'aria-describedby': reasonId }
    : { disabled: false as const, loading: args.loading }
  return <div className="provider-story provider-story__form">
    <h2>Use a supported account</h2>
    <ProviderAuthButton {...common} onClick={args.href === undefined && args.onClick ? args.onClick as () => void : fn()}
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
        onClick={fn()} fullWidth>{`Continue with ${providerProfiles[provider].name}`}</ProviderAuthButton>)}</div>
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
    <ProviderAuthButton ref={buttonRef} provider="github" fullWidth
      onClick={(event: React.MouseEvent<HTMLButtonElement>) => { if (buttonRef.current === event.currentTarget) setActions(n => n + 1) }}>Sign in with GitHub</ProviderAuthButton>
    <label htmlFor={emailId}>Email</label><input id={emailId} type="email" defaultValue="reader@example.test" />
    <p><button className="provider-story__native" type="submit">Continue with email</button></p>
    <p role="status" aria-label="Entry attempts">Provider attempts: {actions}. Email submissions: {submissions}.</p>
  </form>
}

export const ActionSemantics: Story = {
  name: 'Keep provider entry separate from email submission',
  parameters: { ...gallery, docs: { description: { story: 'Pass onClick for a popup, SDK invocation, or local operation. The native type="button" prevents accidental email-form submission. Enter and Space activate exactly once. Refs point to the actual button.' } } },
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
  parameters: { ...gallery, docs: { description: { story: 'Pass href when entry follows a real authentication-start route. The route can create fresh authorization state when followed. This story cancels navigation only to keep the sandbox open; no real OAuth request occurs. Do not add controlled loading to a document navigation.' } } },
  render: () => <div className="provider-story">
    <ProviderAuthButton provider="google" href="/auth/google/start" onClick={navigate}>Continue with Google</ProviderAuthButton>
  </div>,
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
        return <ProviderAuthButton key={provider} provider={provider} fullWidth
          {...lifecycle}
          loadingMessage={`Waiting for ${providerProfiles[provider].name} sign-in.`}
          onClick={(event: React.MouseEvent<HTMLButtonElement>) => start(provider, event.currentTarget)}>{`Sign in with ${providerProfiles[provider].name}`}</ProviderAuthButton>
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
    <ProviderAuthButton provider="github" disabled aria-describedby={id} onClick={unavailableAction}>Sign in with GitHub</ProviderAuthButton>
    <ProviderAuthButton provider="github" href="/auth/github/start" disabled aria-describedby={id} onClick={unavailableLink}>Continue with GitHub</ProviderAuthButton>
    <p id={id}>GitHub sign-in is temporarily unavailable. Use Google or email instead.</p>
    <ProviderAuthButton provider="google" onClick={fn()}>Continue with Google</ProviderAuthButton>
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
    <ProviderAuthButton provider="google" onClick={fn()} fullWidth>Continue with Google</ProviderAuthButton>
    <fieldset className="provider-story__compact"><legend>Additional sign-in methods</legend>
      <div className="provider-story__row">{(['github', 'apple', 'x'] as const).map(provider =>
        <ProviderAuthButton key={provider} provider={provider} iconOnly onClick={fn()}>{`Sign in with ${providerProfiles[provider].name}`}</ProviderAuthButton>)}</div>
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
    <ProviderAuthButton provider="github" onClick={fn()}
      {...(state.disabled ? { disabled: true as const, loading: false as const, 'aria-describedby': reason }
        : { disabled: false as const, loading: state.loading })} loadingMessage="Opening GitHub sign-in.">Sign in with GitHub</ProviderAuthButton>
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
    <section lang="de"><ProviderAuthButton provider="github" onClick={fn()} fullWidth>Mit Ihrem bestehenden GitHub-Konto bei diesem Arbeitsbereich anmelden</ProviderAuthButton></section>
    <section dir="rtl" lang="ar"><ProviderAuthButton provider="google" onClick={fn()} fullWidth>متابعة تسجيل الدخول باستخدام حساب Google</ProviderAuthButton></section>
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
  name: 'Warn about ambiguous configurations',
  parameters: { ...gallery, docs: { description: { story: 'Types reject most conflicts at compile time. In development, the component also warns (console.warn, never throws) about conflicting behavior, placeholder destinations, unnamed controls, unavailable methods without an explanation, removed props and unsupported visual overrides. Production builds skip the checks.' } } },
  render: () => <div className="provider-story"><ProviderAuthButton provider="github" onClick={fn()}>Sign in with GitHub</ProviderAuthButton><p>Use the documented contract to keep provider entry predictable.</p></div>,
  play: async () => {
    const base = { provider: 'github', children: 'Sign in with GitHub', onClick: fn() }
    await expect(getProviderAuthButtonIssues(base)).toEqual([])
    await expect(getProviderAuthButtonIssues({ provider: 'google', children: 'Continue with Google', href: '/auth/google/start' })).toEqual([])
    for (const bad of [
      { ...base, provider: undefined }, { ...base, provider: 'custom' }, { ...base, children: '' },
      { ...base, children: 'Login with Brand' }, { ...base, children: 'GitHub' },
      { ...base, onClick: undefined }, { ...base, label: 'Sign in with GitHub' }, { ...base, onAction: fn() }, { ...base, behavior: 'menu' },
      { ...base, disabled: true }, { ...base, disabled: true, loading: true, 'aria-describedby': 'reason' },
      { ...base, loading: true }, { ...base, iconOnly: true, fullWidth: true },
      { ...base, appearance: 'filled' }, { ...base, 'aria-label': 'Other name' },
      { provider: 'github', children: 'Sign in with GitHub', href: '#' },
      { provider: 'github', children: 'Sign in with GitHub', href: 'javascript:alert(1)' },
      { provider: 'github', children: 'Sign in with GitHub', href: '/auth/start', loading: false },
    ]) await expect(getProviderAuthButtonIssues(bad).length).toBeGreaterThan(0)
  },
}

export const CaptureCancellation: Story = {
  name: 'Let the owning flow cancel activation',
  parameters: { ...gallery, docs: { description: { story: 'Native capture handlers can cancel an action before onClick runs. Use this for an actual flow prerequisite; do not replace the provider label or silently start a different provider.' } } },
  render: () => <CancelBeforeStart />,
  play: async ({ canvas, userEvent }: StoryContext<ProviderAuthButtonProps>) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Sign in with GitHub' }))
    await expect(canvas.getByRole('status', { name: 'Prerequisite result' })).toHaveTextContent('The demo prerequisite canceled activation.')
  },
}
function CancelBeforeStart() {
  const [status, setStatus] = useState('')
  return <div className="provider-story"><ProviderAuthButton provider="github"
    onClickCapture={event => { event.preventDefault(); setStatus('The demo prerequisite canceled activation.') }}
    onClick={() => setStatus('Unexpected activation.')}>Sign in with GitHub</ProviderAuthButton><p role="status" aria-label="Prerequisite result">{status}</p></div>
}
