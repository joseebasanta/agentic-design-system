import { useRef, useState } from 'react'
import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect, fn, waitFor } from 'storybook/test'
import { Icon } from '../../icons/Icon'
import { LinkButton } from './LinkButton'
import { Button } from '../Button/Button'
import type { LinkButtonProps, LinkButtonSize } from './LinkButton'
import { linkButtonDefaults } from './LinkButton.defaults'
import './LinkButton.stories.css'

const defaultTables = Object.fromEntries(Object.entries(linkButtonDefaults).map(([name, value]) => [name, {
  defaultValue: { summary: typeof value === 'string' ? `'${value}'` : String(value) },
}]))

const iconNames = {
  None: null,
  'Arrow left': 'arrow-left-s-line',
  'Arrow right': 'arrow-right-s-line',
  External: 'external-link-line',
} as const
type IconOption = keyof typeof iconNames

type PlaygroundArgs = LinkButtonProps & {
  leadingIconName?: IconOption
  trailingIconName?: IconOption
}

function exampleIcon(name: IconOption, size: LinkButtonSize) {
  const icon = iconNames[name]
  return icon && <Icon name={icon} size={size === 'small' ? 16 : 20} />
}

const meta = {
  title: 'Components/Link Buttons',
  component: LinkButton,
  parameters: { layout: 'centered', a11y: { test: 'error' } },
  args: {
    label: 'Read the guide',
    appearance: linkButtonDefaults.appearance,
    size: linkButtonDefaults.size,
    underline: linkButtonDefaults.underline,
    disabled: false,
    href: '#guide',
    leadingIconName: 'None',
    trailingIconName: 'None',
  },
  argTypes: {
    label: { control: 'text' },
    appearance: { control: 'select', options: ['gray', 'black', 'primary', 'inverse'], table: defaultTables.appearance },
    size: { control: 'select', options: ['medium', 'small'], table: defaultTables.size },
    underline: { control: 'select', options: ['always', 'interaction'], table: defaultTables.underline },
    disabled: { control: 'boolean', table: defaultTables.disabled },
    loading: { control: 'boolean', if: { arg: 'disabled', truthy: false }, table: defaultTables.loading },
    loadingMessage: { control: 'text', table: defaultTables.loadingMessage },
    href: { control: 'text' },
    onAction: { control: false },
    leadingIconName: { control: 'select', options: Object.keys(iconNames), table: { category: 'Playground only' } },
    trailingIconName: { control: 'select', options: Object.keys(iconNames), table: { category: 'Playground only' } },
    behavior: { control: false, table: defaultTables.behavior },
    type: { control: false, table: defaultTables.type },
    leadingIcon: { control: false },
    trailingIcon: { control: false },
  },
} satisfies Meta<PlaygroundArgs>
export default meta
type Story = StoryObj<PlaygroundArgs>

function PlaygroundPreview({ leadingIconName = 'None', trailingIconName = 'None', ...args }: PlaygroundArgs) {
  const leadingIcon = exampleIcon(leadingIconName, args.size ?? 'medium')
  const trailingIcon = exampleIcon(trailingIconName, args.size ?? 'medium')
  // URL args may retain loading after disabled is selected. Normalize only this preview.
  const props: LinkButtonProps = args.behavior === 'action' && args.disabled
    ? { ...args, disabled: true, loading: false }
    : args
  return <div className={`link-story-surface ${args.appearance === 'inverse' ? 'link-story-surface--inverse' : ''}`}>
    <LinkButton {...props} leadingIcon={leadingIcon} trailingIcon={trailingIcon} />
  </div>
}

export const NavigationPlayground: Story = {
  name: 'Playground · navigation',
  parameters: {
    controls: { include: ['label', 'href', 'appearance', 'size', 'underline', 'disabled', 'leadingIconName', 'trailingIconName'] },
    docs: { description: { story: 'Use a real destination for contextual navigation. The native anchor supports copy link, modified clicks, and opening another tab. Inverse is previewed on an approved dark surface.' } },
  },
  render: (args: PlaygroundArgs) => <PlaygroundPreview {...args} />,
}

export const ActionPlayground: Story = {
  name: 'Playground · action',
  args: { behavior: 'action', href: undefined, label: 'Resend link', onAction: fn(), loading: false, loadingMessage: 'Resending link.' },
  argTypes: { appearance: { options: ['gray', 'black', 'primary', 'error', 'inverse'] } },
  parameters: {
    controls: { include: ['label', 'appearance', 'size', 'underline', 'disabled', 'loading', 'loadingMessage', 'leadingIconName', 'trailingIconName'] },
    docs: { description: { story: 'Choose action for an operation in the current context. Loading is controlled, remains focusable, and blocks duplicate activation. Disabled takes precedence in this preview so the controls always produce a supported configuration.' } },
  },
  render: (args: PlaygroundArgs) => <PlaygroundPreview {...args} />,
}

const gallery = { layout: 'padded', controls: { disable: true } }

export const ContextualNavigation: Story = {
  name: 'Help someone reach a resource',
  parameters: { ...gallery, docs: { description: { story: 'A permanent underline identifies the destination inside a sentence. Keep the label specific enough to explain where the link leads.' } } },
  render: () => <div className="link-story-prose">
    <p>Need help choosing a plan? <LinkButton label="Compare plans" href="#plan-comparison" /> before upgrading.</p>
    <section id="plan-comparison" tabIndex={-1}><h2>Plan comparison</h2><p>Compare features and choose the plan that fits your work.</p></section>
  </div>,
  play: async ({ canvas, userEvent }: StoryContext<PlaygroundArgs>) => {
    const link = canvas.getByRole('link', { name: 'Compare plans' })
    await expect(link.tagName).toBe('A')
    await expect(link).toHaveAttribute('href', '#plan-comparison')
    await userEvent.tab()
    await expect(link).toHaveFocus()
    await expect(link.matches(':focus-visible')).toBe(true)
    await expect(getComputedStyle(link).outlineStyle).toBe('solid')
    const navigate = fn((event: Event) => event.preventDefault())
    link.addEventListener('click', navigate, { once: true })
    await userEvent.keyboard('{Enter}')
    await expect(navigate).toHaveBeenCalledOnce()
  },
}

export const NativeLinkBehavior: Story = {
  name: 'Keep browser navigation available',
  parameters: { ...gallery, docs: { description: { story: 'Use target="_blank" only when another tab is justified. Warn in the accessible text. The component adds noopener and noreferrer. Normal navigation keeps native browser behavior.' } } },
  render: () => <div className="link-story-row">
    <LinkButton label="Read documentation" href="https://www.w3.org/WAI/ARIA/apg/patterns/link/"
      target="_blank" aria-describedby="external-destination" trailingIcon={<Icon name="external-link-line" size={20} />} />
    <span id="external-destination">Opens in a new tab.</span>
  </div>,
  play: async ({ canvas }: StoryContext<PlaygroundArgs>) => {
    const link = canvas.getByRole('link', { name: 'Read documentation' })
    await expect(link).toHaveAttribute('target', '_blank')
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    await expect(link).toHaveAccessibleDescription('Opens in a new tab.')
    await expect(link.querySelector('.ads-link-button__icon')).toHaveAttribute('aria-hidden', 'true')
  },
}

function ResendExample() {
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState('')
  const [attempts, setAttempts] = useState(0)
  const inFlight = useRef(false)
  const requestAttempt = useRef(0)
  const finishRequest = useRef<(() => void) | null>(null)
  const ref = useRef<HTMLButtonElement>(null)

  async function resend() {
    if (inFlight.current) return
    inFlight.current = true
    setLoading(true)
    setStatus('')
    const attempt = ++requestAttempt.current
    setAttempts(attempt)
    try {
      // The demo response is resolved explicitly, making failure/retry reproducible.
      await new Promise<void>(resolve => { finishRequest.current = resolve })
      if (attempt === 1) throw new Error('Demo delivery failure')
      setStatus('A new sign-in link has been sent.')
    } catch {
      setStatus('The link could not be sent. Try again.')
    } finally {
      inFlight.current = false
      finishRequest.current = null
      setLoading(false)
      ref.current?.focus()
    }
  }

  return <div className="link-story-prose">
    <p>Check your inbox for your sign-in link.</p>
    <LinkButton ref={ref} behavior="action" label="Resend link" onAction={resend}
      loading={loading} loadingMessage="Resending your sign-in link." />
    <p role="status">{status}</p>
    <p>Requests started <output>{attempts}</output></p>
    <button type="button" disabled={!loading} onClick={() => finishRequest.current?.()}>Resolve demo response</button>
  </div>
}

export const AsyncAction: Story = {
  name: 'Resend a link with progress and retry',
  parameters: { ...gallery, docs: { description: { story: 'The owning flow locks the operation before awaiting it, controls loading, and reports the result. Resolve the first demo response to see failure, then retry for success. The action keeps its label and meaning throughout.' } } },
  render: () => <ResendExample />,
  play: async ({ canvas, userEvent }: StoryContext<PlaygroundArgs>) => {
    const action = canvas.getByRole('button', { name: 'Resend link' })
    const original = action.getBoundingClientRect()
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')
    await expect(action).toHaveFocus()
    await expect(action).toHaveAttribute('aria-busy', 'true')
    await expect(action).toHaveAccessibleName('Resend link')
    await expect(canvas.getByText('Resending your sign-in link.')).toBeInTheDocument()
    await expect(action.getBoundingClientRect().width).toBe(original.width)
    await expect(action.getBoundingClientRect().height).toBe(original.height)
    await userEvent.keyboard('{Enter} ')
    await userEvent.click(action)
    await expect(canvas.getByText('1', { selector: 'output' })).toBeInTheDocument()
    await userEvent.click(canvas.getByRole('button', { name: 'Resolve demo response' }))
    await expect(canvas.getByText('The link could not be sent. Try again.')).toBeInTheDocument()
    await expect(action).not.toHaveAttribute('aria-busy')
    await expect(action).toHaveFocus()
    await userEvent.keyboard(' ')
    await expect(canvas.getByText('2', { selector: 'output' })).toBeInTheDocument()
    await userEvent.click(canvas.getByRole('button', { name: 'Resolve demo response' }))
    await expect(canvas.getByText('A new sign-in link has been sent.')).toBeInTheDocument()
    await expect(action).toHaveFocus()
  },
}

const navigationClick = fn()
const disabledAction = fn()
const enabledAction = fn()

export const Unavailable: Story = {
  name: 'Explain why an interaction is unavailable',
  parameters: { ...gallery, docs: { description: { story: 'Unavailable controls leave the tab order. A disabled link removes its destination, preventing modified clicks and browser-menu navigation. Explain availability and the next step nearby.' } } },
  render: () => <div className="link-story-row">
    <LinkButton label="Read the report" href="#report" disabled onClick={navigationClick} aria-describedby="report-reason" />
    <span id="report-reason">The report will be available after processing.</span>
    <LinkButton behavior="action" label="Resend link" disabled onAction={disabledAction} />
    <LinkButton behavior="action" label="Check progress" onAction={enabledAction} />
  </div>,
  play: async ({ canvas, userEvent }: StoryContext<PlaygroundArgs>) => {
    navigationClick.mockClear()
    disabledAction.mockClear()
    enabledAction.mockClear()
    const link = canvas.getByRole('link', { name: 'Read the report' })
    await expect(link).not.toHaveAttribute('href')
    await expect(link).toHaveAttribute('aria-disabled', 'true')
    await expect(link).toHaveAccessibleDescription('The report will be available after processing.')
    await userEvent.tab()
    const enabled = canvas.getByRole('button', { name: 'Check progress' })
    await expect(enabled).toHaveFocus()
    await expect(enabled).toHaveAttribute('type', 'button')
    await userEvent.keyboard('{Enter} ')
    await expect(enabledAction).toHaveBeenCalledTimes(2)
    await userEvent.click(link)
    await userEvent.pointer({ target: link, keys: '[MouseMiddle]' })
    await userEvent.click(canvas.getByRole('button', { name: 'Resend link' }))
    await expect(navigationClick).not.toHaveBeenCalled()
    await expect(disabledAction).not.toHaveBeenCalled()
  },
}

export const AppearanceChoices: Story = {
  name: 'Choose an appearance for its meaning',
  parameters: { ...gallery, docs: { description: { story: 'Primary is discoverable, gray is auxiliary, black is strongly neutral, error identifies a destructive action, and inverse belongs on an approved dark surface. Error foregrounds use darker red tokens in light mode to meet text contrast.' } } },
  render: () => <div className="link-story-grid">
    <LinkButton label="Compare plans" href="#plans" />
    <LinkButton label="View metadata" href="#metadata" appearance="gray" />
    <LinkButton label="View all projects" href="#projects" appearance="black" />
    <LinkButton behavior="action" label="Review workspace deletion" appearance="error" onAction={fn()} />
    <div className="link-story-surface link-story-surface--inverse"><LinkButton label="Read the guide" href="#guide" appearance="inverse" /></div>
  </div>,
}

function DeleteReviewExample() {
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [status, setStatus] = useState('')
  return <div className="link-story-prose">
    <p>Review the consequences before deleting the Atlas demo workspace.</p>
    <LinkButton ref={trigger} behavior="action" label="Review workspace deletion" appearance="error"
      onAction={() => dialog.current?.showModal()} />
    <dialog ref={dialog} aria-labelledby="delete-review-title" onKeyDown={event => {
      if (event.key === 'Escape') { event.preventDefault(); dialog.current?.close() }
    }} onClose={() => trigger.current?.focus()}>
      <h2 id="delete-review-title">Delete the Atlas demo workspace?</h2>
      <p>This demo confirmation represents permanent removal of the workspace and its projects.</p>
      <div className="link-story-row">
        <Button appearance="neutral" visualStyle="stroke" autoFocus onClick={() => dialog.current?.close()}>Cancel</Button>
        <Button appearance="error" onClick={() => {
          setStatus('Demo workspace deletion confirmed.')
          dialog.current?.close()
        }}>Delete Atlas demo workspace</Button>
      </div>
    </dialog>
    <p role="status">{status}</p>
  </div>
}

export const DestructiveEntryPoint: Story = {
  name: 'Review a consequential action before confirming',
  parameters: { ...gallery, docs: { description: { story: 'Use an Error Link Button to enter a review flow. The final consequential action uses a clearly labeled Button. Cancel receives initial focus, Escape cancels, and closing returns focus to the entry point. This story operates on demo state.' } } },
  render: () => <DeleteReviewExample />,
  play: async ({ canvas, userEvent }: StoryContext<PlaygroundArgs>) => {
    const trigger = canvas.getByRole('button', { name: 'Review workspace deletion' })
    await userEvent.click(trigger)
    await expect(canvas.getByRole('dialog')).toBeVisible()
    await expect(canvas.getByRole('button', { name: 'Cancel' })).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(canvas.queryByRole('dialog')).not.toBeInTheDocument())
    await expect(trigger).toHaveFocus()
    await userEvent.click(trigger)
    await userEvent.click(canvas.getByRole('button', { name: 'Delete Atlas demo workspace' }))
    await expect(canvas.getByText('Demo workspace deletion confirmed.')).toBeInTheDocument()
    await expect(trigger).toHaveFocus()
  },
}

function ExpandDetailsExample() {
  const [expanded, setExpanded] = useState(false)
  return <div className="link-story-prose">
    <LinkButton behavior="action" label={expanded ? 'Hide details' : 'Show details'}
      onAction={() => setExpanded(value => !value)} aria-expanded={expanded} aria-controls="workspace-details" />
    <div id="workspace-details" hidden={!expanded}>Workspace metadata and access information.</div>
  </div>
}

export const LocalAction: Story = {
  name: 'Reveal details in the current context',
  parameters: { ...gallery, docs: { description: { story: 'Use action behavior to expand content. Communicate the expanded state and the controlled region through native ARIA attributes, and keep focus on the action while the region is revealed.' } } },
  render: () => <ExpandDetailsExample />,
  play: async ({ canvas, userEvent }: StoryContext<PlaygroundArgs>) => {
    const action = canvas.getByRole('button', { name: 'Show details' })
    await expect(action).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(action)
    await expect(action).toHaveAttribute('aria-expanded', 'true')
    await expect(action).toHaveAccessibleName('Hide details')
    await expect(canvas.getByText('Workspace metadata and access information.')).toBeVisible()
    await expect(action).toHaveFocus()
  },
}

const states = [
  { name: 'Default' },
  { name: 'Hover', className: 'link-story-hover' },
  { name: 'Focus-visible', className: 'link-story-focus' },
  { name: 'Disabled', disabled: true },
] as const

export const StateMatrix: Story = {
  name: 'Compare sizes, underline, and states',
  parameters: { ...gallery, pseudo: { hover: '.link-story-hover', focusVisible: '.link-story-focus' }, docs: { description: { story: 'Each size and underline policy is shown in all four Figma states, with the additional keyboard outline from the reviewed web contract. Storybook alone forces these preview states.' } } },
  render: () => <div className="link-story-table-scroll"><table className="link-story-table">
    <caption>Reviewed web states · two sizes and two underline policies</caption>
    <thead><tr><th scope="col">Size / underline</th>{states.map(state => <th scope="col" key={state.name}>{state.name}</th>)}</tr></thead>
    <tbody>{(['medium', 'small'] as const).flatMap(size => (['always', 'interaction'] as const).map(underline =>
      <tr key={`${size}-${underline}`}><th scope="row">{size} / {underline}</th>{states.map(({ name, ...state }) => <td key={name}>
        <LinkButton {...state} label="Read the guide" href="#guide" size={size} underline={underline}
          leadingIcon={<Icon name="arrow-left-s-line" size={size === 'small' ? 16 : 20} />}
          trailingIcon={<Icon name="arrow-right-s-line" size={size === 'small' ? 16 : 20} />} />
      </td>)}</tr>
    ))}</tbody>
  </table></div>,
}

export const ThemeSurfaces: Story = {
  name: 'Use readable colors in every theme',
  parameters: { ...gallery, docs: { description: { story: 'Semantic component mappings use existing palette tokens. Dark mode, Orange, Sky, and Error receive foreground adjustments to meet 4.5:1 text contrast on the main surface. Inverse is reserved for a dark background.' } } },
  render: () => <div className="link-story-grid">{(['light', 'dark'] as const).flatMap(mode =>
    (['blue', 'purple', 'orange', 'sky'] as const).map(brand => <div key={`${mode}-${brand}`} data-color-scope=""
      data-color-mode={mode} data-color-brand={brand} data-color-neutral="gray" className="link-story-theme">
      <h3>{mode} / {brand}</h3>
      <div className="link-story-row">
        <LinkButton label="Compare plans" href="#plans" />
        <LinkButton label="View details" href="#details" appearance="gray" />
        <LinkButton behavior="action" label="Review deletion" appearance="error" onAction={fn()} />
      </div>
    </div>))}</div>,
}

export const LabelsAndIcons: Story = {
  name: 'Keep complete labels and purposeful icons',
  parameters: { ...gallery, docs: { description: { story: 'Use a visible label with zero, one, or two decorative icons. Match Medium icons to 20 px and Small icons to 16 px. Long labels wrap without shrinking or truncation.' } } },
  render: () => <div className="link-story-grid">
    <LinkButton label="Read the guide" href="#guide" />
    <LinkButton label="Back to projects" href="#projects" leadingIcon={<Icon name="arrow-left-s-line" size={20} />} />
    <LinkButton label="Compare plans" href="#plans" trailingIcon={<Icon name="arrow-right-s-line" size={20} />} />
    <LinkButton label="Browse resources" href="#resources" leadingIcon={<Icon name="arrow-left-s-line" size={20} />} trailingIcon={<Icon name="arrow-right-s-line" size={20} />} />
    <div style={{ width: 180 }}><LinkButton label="Read the complete workspace access and recovery guide" href="#recovery" trailingIcon={<Icon name="arrow-right-s-line" size={20} />} /></div>
    <LinkButton label="View metadata" href="#metadata" size="small" />
  </div>,
  play: async ({ canvas }: StoryContext<PlaygroundArgs>) => {
    const long = canvas.getByRole('link', { name: 'Read the complete workspace access and recovery guide' })
    await expect(long.getBoundingClientRect().width).toBeLessThanOrEqual(180)
    await expect(long.getBoundingClientRect().height).toBeGreaterThan(24)
    await expect(long.scrollWidth).toBeLessThanOrEqual(long.clientWidth)
    for (const icon of canvas.getByRole('link', { name: 'Browse resources' }).querySelectorAll('.ads-link-button__icon')) {
      await expect(icon).toHaveAttribute('aria-hidden', 'true')
      await expect(icon.getBoundingClientRect().width).toBe(20)
    }
  },
}

export const RefAndNativeEvents: Story = {
  name: 'Integrate native refs and events',
  parameters: { ...gallery, docs: { description: { story: 'Refs point to the actual anchor or button. Navigation events can observe or prevent the native action. Action capture handlers may cancel activation through preventDefault.' } } },
  render: () => {
    return <NativeIntegration />
  },
  play: async ({ canvas, userEvent }: StoryContext<PlaygroundArgs>) => {
    const link = canvas.getByRole('link', { name: 'Inspect guide destination' })
    await userEvent.click(link)
    await expect(canvas.getByText('Anchor ref and click received.')).toBeInTheDocument()
    await userEvent.click(canvas.getByRole('button', { name: 'Cancel this demo action' }))
    await expect(canvas.getByText('Action canceled before activation.')).toBeInTheDocument()
  },
}

function NativeIntegration() {
  const anchorRef = useRef<HTMLAnchorElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [message, setMessage] = useState('')
  return <div className="link-story-grid">
    <LinkButton ref={anchorRef} label="Inspect guide destination" href="#guide" onClick={event => {
      event.preventDefault()
      if (anchorRef.current === event.currentTarget) setMessage('Anchor ref and click received.')
    }} />
    <LinkButton ref={buttonRef} behavior="action" label="Cancel this demo action"
      onClickCapture={event => { event.preventDefault(); setMessage('Action canceled before activation.') }}
      onAction={() => setMessage('Unexpected activation.')} />
    <p role="status">{message}</p>
  </div>
}
