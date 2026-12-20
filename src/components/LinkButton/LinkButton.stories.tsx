import { useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect, fn, waitFor } from 'storybook/test'
import { Button, Icon, LinkButton } from '@joseebasanta/agentic-design-system'
import type { LinkButtonAppearance, LinkButtonProps, LinkButtonSize } from '@joseebasanta/agentic-design-system'
import { linkButtonDefaults } from './LinkButton.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { ResendLinkAction } from './examples'
import './LinkButton.stories.css'

const defaultTables = argTableFromDefaults(linkButtonDefaults)

const iconNames = {
  None: null,
  'Arrow left': 'arrow-left-s-line',
  'Arrow right': 'arrow-right-s-line',
  External: 'external-link-line',
} as const
type IconOption = keyof typeof iconNames

/** Controls for both forms: href present = link, href absent + onClick = action. */
type PlaygroundArgs = {
  children: string
  href?: string
  onClick?: () => void
  appearance?: LinkButtonAppearance
  size?: LinkButtonSize
  underline?: 'always' | 'interaction'
  disabled?: boolean
  loading?: boolean
  loadingMessage?: string
  type?: 'button' | 'submit' | 'reset'
  leadingIcon?: ReactNode
  trailingIcon?: ReactNode
  leadingIconName?: IconOption
  trailingIconName?: IconOption
}

function exampleIcon(name: IconOption, size: LinkButtonSize) {
  const icon = iconNames[name]
  return icon && <Icon name={icon} size={size === 'small' ? 16 : 20} />
}

const meta = {
  title: 'Components/LinkButton',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['stable', 'actions'],
  component: LinkButton,
  parameters: { layout: 'centered' },
  args: {
    children: 'Read the guide',
    appearance: linkButtonDefaults.appearance,
    size: linkButtonDefaults.size,
    underline: linkButtonDefaults.underline,
    disabled: false,
    href: '#guide',
    leadingIconName: 'None',
    trailingIconName: 'None',
  },
  argTypes: {
    children: { control: 'text' },
    appearance: { control: 'select', options: ['primary', 'neutral', 'strong', 'inverse'], table: defaultTables.appearance },
    size: { control: 'select', options: ['medium', 'small'], table: defaultTables.size },
    underline: { control: 'select', options: ['always', 'interaction'], table: defaultTables.underline },
    disabled: { control: 'boolean', table: defaultTables.disabled },
    loading: { control: 'boolean', if: { arg: 'disabled', truthy: false }, table: defaultTables.loading, description: 'Actions only. Controlled progress: blocks repeated activation, keeps focus and the label, and shows a spinner without changing size. Set it before awaiting work.' },
    loadingMessage: { control: 'text', table: defaultTables.loadingMessage, description: 'Actions only. Polite progress announcement while loading, such as "Resending your sign-in link."' },
    href: { control: 'text', description: 'Real destination. Its presence renders an anchor (or the AdsProvider linkComponent); omit it for an action.' },
    onClick: { control: false, description: 'Action handler. Required when href is absent; its presence renders a native button. On a link it only observes the navigation click.' },
    leadingIconName: { control: 'select', options: Object.keys(iconNames), table: { category: 'Playground only' } },
    trailingIconName: { control: 'select', options: Object.keys(iconNames), table: { category: 'Playground only' } },
    type: { control: false, table: defaultTables.type, description: 'Actions only. Native button type; opt into submit only for an actual form submission.' },
    leadingIcon: { control: false },
    trailingIcon: { control: false },
  },
} satisfies Meta<LinkButtonProps & Pick<PlaygroundArgs, 'leadingIconName' | 'trailingIconName'>>
export default meta
type Story = StoryObj<PlaygroundArgs>

function PlaygroundPreview({ leadingIconName = 'None', trailingIconName = 'None', ...args }: PlaygroundArgs) {
  const leadingIcon = exampleIcon(leadingIconName, args.size ?? 'medium')
  const trailingIcon = exampleIcon(trailingIconName, args.size ?? 'medium')
  // URL args may retain loading after disabled is selected. Normalize only this preview.
  const props = (args.href === undefined && args.disabled
    ? { ...args, disabled: true, loading: false }
    : args) as unknown as LinkButtonProps
  return <div className={`link-story-surface ${args.appearance === 'inverse' ? 'link-story-surface--inverse' : ''}`}>
    <LinkButton {...props} leadingIcon={leadingIcon} trailingIcon={trailingIcon} />
  </div>
}

export const NavigationPlayground: Story = {
  name: 'Playground · navigation',
  parameters: {
    controls: { include: ['children', 'href', 'appearance', 'size', 'underline', 'disabled', 'leadingIconName', 'trailingIconName'] },
    docs: { description: { story: 'Use a real destination for contextual navigation. The native anchor supports copy link, modified clicks, and opening another tab. Inverse is previewed on an approved dark surface.' } },
  },
  render: (args: PlaygroundArgs) => <PlaygroundPreview {...args} />,
}

export const ActionPlayground: Story = {
  name: 'Playground · action',
  args: { href: undefined, children: 'Resend link', onClick: fn(), loading: false, loadingMessage: 'Resending link.' },
  argTypes: { appearance: { options: ['primary', 'neutral', 'strong', 'error', 'inverse'] } },
  parameters: {
    controls: { include: ['children', 'appearance', 'size', 'underline', 'disabled', 'loading', 'loadingMessage', 'leadingIconName', 'trailingIconName'] },
    docs: { description: { story: 'Omit href and pass onClick for an operation in the current context. Loading is controlled, remains focusable, and blocks duplicate activation. Disabled takes precedence in this preview so the controls always produce a supported configuration.' } },
  },
  render: (args: PlaygroundArgs) => <PlaygroundPreview {...args} />,
}

const gallery = { layout: 'padded', controls: { disable: true } }

export const ContextualNavigation: Story = {
  name: 'Help someone reach a resource',
  parameters: { ...gallery, docs: { description: { story: 'A permanent underline identifies the destination inside a sentence. Keep the label specific enough to explain where the link leads.' } } },
  render: () => <div className="link-story-prose">
    <p>Need help choosing a plan? <LinkButton href="#plan-comparison">Compare plans</LinkButton> before upgrading.</p>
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
    <LinkButton href="https://www.w3.org/WAI/ARIA/apg/patterns/link/"
      target="_blank" aria-describedby="external-destination" trailingIcon={<Icon name="external-link-line" size={20} />}>Read documentation</LinkButton>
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
  const [attempts, setAttempts] = useState(0)
  const [pending, setPending] = useState(false)
  const finishRequest = useRef<(() => void) | null>(null)

  // Demo transport: the first response fails and later ones succeed, resolved by the button below.
  function resend() {
    const attempt = attempts + 1
    setAttempts(attempt)
    setPending(true)
    return new Promise<void>((resolve, reject) => {
      finishRequest.current = () => {
        finishRequest.current = null
        setPending(false)
        if (attempt === 1) reject(new Error('Demo delivery failure'))
        else resolve()
      }
    })
  }

  return <div className="link-story-prose">
    <ResendLinkAction resend={resend} />
    <p>Requests started <output>{attempts}</output></p>
    <button type="button" disabled={!pending} onClick={() => finishRequest.current?.()}>Resolve demo response</button>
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
    <LinkButton href="#report" disabled onClick={navigationClick} aria-describedby="report-reason">Read the report</LinkButton>
    <span id="report-reason">The report will be available after processing.</span>
    <LinkButton disabled onClick={disabledAction}>Resend link</LinkButton>
    <LinkButton onClick={enabledAction}>Check progress</LinkButton>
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
  parameters: { ...gallery, docs: { description: { story: 'Primary is discoverable, neutral is auxiliary, strong is high-contrast neutral, error identifies a destructive action, and inverse belongs on an approved dark surface. Error foregrounds use darker red tokens in light mode to meet text contrast.' } } },
  render: () => <div className="link-story-grid">
    <LinkButton href="#plans">Compare plans</LinkButton>
    <LinkButton href="#metadata" appearance="neutral">View metadata</LinkButton>
    <LinkButton href="#projects" appearance="strong">View all projects</LinkButton>
    <LinkButton appearance="error" onClick={fn()}>Review workspace deletion</LinkButton>
    <div className="link-story-surface link-story-surface--inverse"><LinkButton href="#guide" appearance="inverse">Read the guide</LinkButton></div>
  </div>,
}

function DeleteReviewExample() {
  const dialog = useRef<HTMLDialogElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [status, setStatus] = useState('')
  return <div className="link-story-prose">
    <p>Review the consequences before deleting the Atlas demo workspace.</p>
    <LinkButton ref={trigger} appearance="error"
      onClick={() => dialog.current?.showModal()}>Review workspace deletion</LinkButton>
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
    <LinkButton
      onClick={() => setExpanded(value => !value)} aria-expanded={expanded} aria-controls="workspace-details">{expanded ? 'Hide details' : 'Show details'}</LinkButton>
    <div id="workspace-details" hidden={!expanded}>Workspace metadata and access information.</div>
  </div>
}

export const LocalAction: Story = {
  name: 'Reveal details in the current context',
  parameters: { ...gallery, docs: { description: { story: 'Use an action (onClick, no href) to expand content. Communicate the expanded state and the controlled region through native ARIA attributes, and keep focus on the action while the region is revealed.' } } },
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
        <LinkButton {...state} href="#guide" size={size} underline={underline}
          leadingIcon={<Icon name="arrow-left-s-line" size={size === 'small' ? 16 : 20} />}
          trailingIcon={<Icon name="arrow-right-s-line" size={size === 'small' ? 16 : 20} />}>Read the guide</LinkButton>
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
        <LinkButton href="#plans">Compare plans</LinkButton>
        <LinkButton href="#details" appearance="neutral">View details</LinkButton>
        <LinkButton appearance="error" onClick={fn()}>Review deletion</LinkButton>
      </div>
    </div>))}</div>,
}

export const LabelsAndIcons: Story = {
  name: 'Keep complete labels and purposeful icons',
  parameters: { ...gallery, docs: { description: { story: 'Use a visible label with zero, one, or two decorative icons. Match Medium icons to 20 px and Small icons to 16 px. Long labels wrap without shrinking or truncation.' } } },
  render: () => <div className="link-story-grid">
    <LinkButton href="#guide">Read the guide</LinkButton>
    <LinkButton href="#projects" leadingIcon={<Icon name="arrow-left-s-line" size={20} />}>Back to projects</LinkButton>
    <LinkButton href="#plans" trailingIcon={<Icon name="arrow-right-s-line" size={20} />}>Compare plans</LinkButton>
    <LinkButton href="#resources" leadingIcon={<Icon name="arrow-left-s-line" size={20} />} trailingIcon={<Icon name="arrow-right-s-line" size={20} />}>Browse resources</LinkButton>
    <div style={{ width: 180 }}><LinkButton href="#recovery" trailingIcon={<Icon name="arrow-right-s-line" size={20} />}>Read the complete workspace access and recovery guide</LinkButton></div>
    <LinkButton href="#metadata" size="small">View metadata</LinkButton>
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
    <LinkButton ref={anchorRef} href="#guide" onClick={event => {
      event.preventDefault()
      if (anchorRef.current === event.currentTarget) setMessage('Anchor ref and click received.')
    }}>Inspect guide destination</LinkButton>
    <LinkButton ref={buttonRef}
      onClickCapture={event => { event.preventDefault(); setMessage('Action canceled before activation.') }}
      onClick={() => setMessage('Unexpected activation.')}>Cancel this demo action</LinkButton>
    <p role="status">{message}</p>
  </div>
}
