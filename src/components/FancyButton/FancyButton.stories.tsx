import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, waitFor } from 'storybook/test'
import { Button, FancyButton, Icon } from '@joseebasanta/agentic-design-system'
import type { FancyButtonAppearance, FancyButtonProps, FancyButtonSize } from '@joseebasanta/agentic-design-system'
import { fancyButtonDefaults } from './FancyButton.defaults'
import { fancyButtonAppearances, fancyButtonSizes, getFancyButtonIssues } from './FancyButton.contract'
import { argTableFromDefaults } from '../../storybook/argTable'
import { VerifyCodeForm } from './examples'
import './FancyButton.stories.css'

const defaultTables = argTableFromDefaults(fancyButtonDefaults)

const icons = {
  None: null,
  'Arrow left': <Icon name="arrow-left-s-line" size={20} />,
  'Arrow right': <Icon name="arrow-right-s-line" size={20} />,
}
const iconControl = { control: 'select', options: Object.keys(icons), mapping: icons } as const

const sizeLabels = {
  medium: 'Medium (40 px)',
  small: 'Small (36 px)',
  'x-small': 'X-Small (32 px)',
} satisfies Record<FancyButtonSize, string>

const meta = {
  title: 'Components/FancyButton',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'actions'],
  component: FancyButton,
  parameters: { layout: 'centered' },
  args: {
    children: 'Continue',
    appearance: fancyButtonDefaults.appearance,
    size: fancyButtonDefaults.size,
    fullWidth: false,
    loading: false,
    loadingMessage: 'Saving your details.',
    disabled: false,
    type: 'button',
    onClick: fn(),
  },
  argTypes: {
    children: { control: 'text' },
    appearance: { control: 'select', options: fancyButtonAppearances, table: defaultTables.appearance },
    size: { control: { type: 'select', labels: sizeLabels }, options: fancyButtonSizes, table: defaultTables.size },
    fullWidth: { control: 'boolean', table: defaultTables.fullWidth },
    leadingIcon: iconControl,
    trailingIcon: iconControl,
    loading: { control: 'boolean', table: defaultTables.loading },
    loadingMessage: { control: 'text', table: defaultTables.loadingMessage },
    disabled: { control: 'boolean', table: defaultTables.disabled },
    type: { control: 'select', options: ['button', 'submit', 'reset'], table: defaultTables.type },
  },
} satisfies Meta<typeof FancyButton>
export default meta
type Story = StoryObj<typeof meta>

export const Playground: Story = {
  parameters: {
    controls: { include: ['children', 'appearance', 'size', 'fullWidth', 'leadingIcon', 'trailingIcon', 'loading', 'loadingMessage', 'disabled', 'type'] },
    docs: { description: { story: 'Every FancyButton prop. With no props it is a medium primary button with no icons.' } },
  },
  render: (args) => <FancyButton {...args} />,
}

const gallery = { layout: 'padded', controls: { disable: true } }

export const LeadWithOneAction: Story = {
  name: 'Lead with one raised action',
  parameters: { ...gallery, docs: { description: { story: 'Use FancyButton for the action that moves the task forward and a quieter one beside it. The gradient draws the eye, so a second raised or filled button would compete with it. The supporting action can be FancyButton `basic` or Button `stroke`.' } } },
  render: () => <div className="fancy-story-grid">
    <section className="fancy-story-guide" aria-labelledby="fancy-lead-basic">
      <h3 id="fancy-lead-basic">Create your workspace</h3>
      <p>Basic keeps Back in the same family without competing with Continue.</p>
      <div className="fancy-story-row">
        <FancyButton appearance="basic">Back</FancyButton>
        <FancyButton>Continue</FancyButton>
      </div>
    </section>
    <section className="fancy-story-guide" aria-labelledby="fancy-lead-button">
      <h3 id="fancy-lead-button">Invite your team</h3>
      <p>A Button with visualStyle stroke works as the supporting action too.</p>
      <div className="fancy-story-row">
        <Button appearance="neutral" visualStyle="stroke">Skip for now</Button>
        <FancyButton>Send invites</FancyButton>
      </div>
    </section>
  </div>,
}

export const ChooseAnAppearance: Story = {
  name: 'Choose an appearance for its meaning',
  parameters: { ...gallery, docs: { description: { story: 'Pick the appearance from what the action does, not from the color you want. Primary, neutral and error are dominant; basic is the supporting one.' } } },
  render: () => <div className="fancy-story-choices">
    <FancyButton appearance="primary">Create project</FancyButton>
    <p><strong>primary</strong>: advances or completes the task.</p>
    <FancyButton appearance="neutral">Open dashboard</FancyButton>
    <p><strong>neutral</strong>: the main action where brand color is not wanted.</p>
    <FancyButton appearance="error">Delete workspace</FancyButton>
    <p><strong>error</strong>: removes data or access. Not for a failed request.</p>
    <FancyButton appearance="basic">Cancel</FancyButton>
    <p><strong>basic</strong>: supports or dismisses, next to one of the others.</p>
  </div>,
}

export const ConfirmDestruction: Story = {
  name: 'Name what a destructive action removes',
  parameters: { ...gallery, docs: { description: { story: 'The label repeats the consequence, so the button makes sense without the text above it. For irreversible deletion put these actions in a confirmation dialog; the Button page has a complete one with focus and Escape handling.' } } },
  render: () => <section className="fancy-story-guide" aria-labelledby="fancy-delete">
    <h3 id="fancy-delete">Delete the Atlas workspace?</h3>
    <p>This permanently removes the workspace and all its files.</p>
    <div className="fancy-story-row">
      <FancyButton appearance="basic">Cancel</FancyButton>
      <FancyButton appearance="error">Delete Atlas workspace</FancyButton>
    </div>
  </section>,
}

const verifyRequest = fn(async (code: string) => {
  await new Promise((resolve) => setTimeout(resolve, 400))
  return code === '123456'
})

export const AsyncSubmission: Story = {
  name: 'Verify a code once and report the result',
  parameters: { ...gallery, docs: { description: { story: 'A full-width submit action, as Figma uses it on sign-in and verification screens. The form sets `loading` before awaiting and guards every submission path. Use 123456 to succeed; any other code shows a field error and keeps the value.' } } },
  render: () => <VerifyCodeForm verifyCode={verifyRequest} />,
  play: async ({ canvas, userEvent }) => {
    verifyRequest.mockClear()
    const button = canvas.getByRole('button', { name: 'Verify' })
    const input = canvas.getByRole('textbox', { name: 'Verification code' })
    const form = canvas.getByRole('form', { name: 'Verify your email' }) as HTMLFormElement
    await expect(button).toHaveAttribute('type', 'submit')
    await expect(button.getBoundingClientRect().width).toBe(form.getBoundingClientRect().width)

    await userEvent.click(button)
    await expect(verifyRequest).not.toHaveBeenCalled()
    await expect(input).toHaveAccessibleDescription('Enter the code from your email.')

    await userEvent.type(input, '000000')
    const before = button.getBoundingClientRect()
    await userEvent.click(button)
    await expect(button).toHaveAttribute('aria-busy', 'true')
    await expect(button).toHaveFocus()
    await expect(button).toHaveAccessibleName('Verify')
    await expect(canvas.getByText('Verifying your code.')).toBeInTheDocument()
    await expect(button.getBoundingClientRect().width).toBe(before.width)
    await expect(button.getBoundingClientRect().height).toBe(before.height)
    button.click()
    form.requestSubmit()
    await userEvent.keyboard('{Enter} ')
    await expect(verifyRequest).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(input).toHaveAccessibleDescription('That code is not valid. Check your email and try again.'))
    await expect(input).toHaveValue('000000')
    await expect(button).not.toHaveAttribute('aria-busy')

    await userEvent.clear(input)
    await userEvent.type(input, '123456{Enter}')
    await waitFor(() => expect(canvas.getByText('Email verified.')).toBeInTheDocument())
    await expect(verifyRequest).toHaveBeenCalledTimes(2)
  },
}

const blockedClick = fn()
const allowedClick = fn()

export const PendingAndUnavailable: Story = {
  name: 'Tell pending from unavailable',
  parameters: { ...gallery, docs: { description: { story: '`loading` means the action is running: it keeps focus and its place in the tab order. `disabled` means the action cannot be used yet: it leaves the tab order, so say why nearby.' } } },
  render: () => <div className="fancy-story-guide">
    <div className="fancy-story-row">
      <FancyButton loading loadingMessage="Creating your project." onClick={blockedClick}>Create project</FancyButton>
      <FancyButton disabled onClick={blockedClick} aria-describedby="fancy-disabled-reason">Send invites</FancyButton>
      <FancyButton appearance="basic" onClick={allowedClick}>Cancel</FancyButton>
    </div>
    <p id="fancy-disabled-reason" style={{ marginBlockStart: 12 }}>Add at least one email address to send invites.</p>
  </div>,
  play: async ({ canvas, userEvent }) => {
    blockedClick.mockClear()
    allowedClick.mockClear()
    const busy = canvas.getByRole('button', { name: 'Create project' })
    const unavailable = canvas.getByRole('button', { name: 'Send invites' })
    const cancel = canvas.getByRole('button', { name: 'Cancel' })
    await expect(unavailable).toBeDisabled()
    await expect(unavailable).toHaveAccessibleDescription('Add at least one email address to send invites.')
    await expect(cancel).toHaveAttribute('type', 'button')

    await userEvent.tab()
    await expect(busy).toHaveFocus()
    await userEvent.keyboard('{Enter} ')
    busy.click()
    await userEvent.tab()
    await expect(cancel).toHaveFocus()
    await expect(blockedClick).not.toHaveBeenCalled()

    // Keyboard focus shows a solid outline.
    const style = getComputedStyle(cancel)
    await expect(style.outlineStyle).toBe('solid')
    await expect(style.outlineWidth).toBe('2px')
    await expect(style.outlineOffset).toBe('2px')
    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    await expect(allowedClick).toHaveBeenCalledTimes(2)
  },
}

export const LongLabels: Story = {
  name: 'Keep the whole label in narrow spaces',
  parameters: { ...gallery, docs: { description: { story: 'Labels wrap and the button grows. They never truncate, because a cut-off label can hide what the action does. Allow for longer text in other languages.' } } },
  render: () => <div className="fancy-story-narrow">
    <FancyButton fullWidth trailingIcon={icons['Arrow right']}>Create workspace and invite every member</FancyButton>
    <FancyButton fullWidth appearance="basic">ZurArbeitsbereichsverwaltungZurückkehren</FancyButton>
  </div>,
  play: async ({ canvas }) => {
    for (const button of canvas.getAllByRole('button')) {
      const label = button.querySelector<HTMLElement>('.ads-button__label')!
      await expect(button.getBoundingClientRect().height).toBeGreaterThan(40)
      await expect(button.getBoundingClientRect().width).toBe(220)
      await expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth)
      await expect(getComputedStyle(label).textOverflow).not.toBe('ellipsis')
    }
  },
}

export const SizesAndIcons: Story = {
  name: 'Choose a size and optional icons',
  parameters: { ...gallery, docs: { description: { story: 'Use medium for the main action of a page or form, and small or x-small where nearby controls are that height. Icons are decorative and optional, so the label must make sense without them.' } } },
  render: () => <div className="fancy-story-grid">{fancyButtonSizes.map((size) =>
    <div className="fancy-story-row" key={size}>
      <FancyButton size={size}>{sizeLabels[size]}</FancyButton>
      <FancyButton size={size} leadingIcon={icons['Arrow left']}>Back</FancyButton>
      <FancyButton size={size} trailingIcon={icons['Arrow right']}>Next</FancyButton>
    </div>)}</div>,
  play: async ({ canvas }) => {
    const buttons = canvas.getAllByRole('button')
    for (const [index, button] of buttons.entries()) {
      const row = Math.floor(index / 3)
      await expect(button.getBoundingClientRect().height).toBe([40, 36, 32][row])
      const style = getComputedStyle(button)
      await expect(style.borderTopLeftRadius).toBe(['10px', '8px', '8px'][row])
      await expect(style.columnGap).toBe('4px')
      await expect(style.fontSize).toBe('14px')
      const icon = button.querySelector('.ads-button__icon')
      if (icon) {
        await expect(icon).toHaveAttribute('aria-hidden', 'true')
        await expect(icon.getBoundingClientRect().width).toBe(20)
      }
    }
  },
}

const states = [
  { name: 'Default' },
  { name: 'Hover', className: 'fancy-story-hover' },
  { name: 'Focus-visible', className: 'fancy-story-focus' },
  { name: 'Disabled', disabled: true },
] as const
const pseudo = { hover: '.fancy-story-hover', focusVisible: '.fancy-story-focus' }

export const StateMatrix: Story = {
  name: 'Figma Matrix · types, sizes and states',
  parameters: { ...gallery, pseudo, docs: { description: { story: 'All 36 Figma variants, plus the focus state Figma does not have. Primary and error fills are darker than in Figma so the white label is readable.' } } },
  render: () => <div className="fancy-story-table-scroll"><table className="fancy-story-table">
    <caption>Fancy Buttons [1.1]</caption>
    <thead><tr><th scope="col">Appearance</th><th scope="col">Size</th>{states.map(({ name }) => <th scope="col" key={name}>{name}</th>)}</tr></thead>
    <tbody>{fancyButtonAppearances.flatMap((appearance) => fancyButtonSizes.map((size) =>
      <tr key={`${appearance}-${size}`}>
        <td>{appearance}</td><th scope="row">{size}</th>
        {states.map(({ name, ...state }) => <td key={name}>
          <FancyButton {...state} appearance={appearance} size={size}
            leadingIcon={icons['Arrow left']} trailingIcon={icons['Arrow right']}>Button</FancyButton>
        </td>)}
      </tr>))}</tbody>
  </table></div>,
}

type RGBA = [number, number, number, number]

/** Let the browser turn any CSS color into sRGB numbers. */
function toRgba(color: string): RGBA {
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
  context.fillStyle = color
  context.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data
  return [r, g, b, a / 255]
}

function luminance(rgb: readonly number[]) {
  const [r, g, b] = rgb.map((value) => value / 255).map((c) => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

type Look = { fill: RGBA; sheen: RGBA; shade: RGBA; ink: RGBA }

/**
 * The colors of a resting button, or the ones its :hover rule switches to. Read from
 * the variables because the pseudo-states addon forces :hover only after play ends; a
 * real pointer checks the rule itself in src/visual/components.visual.test.tsx.
 */
function lookOf(button: HTMLElement, state: 'default' | 'hover'): Look {
  const style = getComputedStyle(button)
  const read = (name: string) => toRgba(style.getPropertyValue(name) || 'transparent')
  const hover = state === 'hover'
  const flat = style.backgroundImage === 'none'
  const clear: RGBA = [0, 0, 0, 0]
  return {
    fill: hover ? read('--ads-button-hover-bg') : toRgba(style.backgroundColor),
    sheen: flat ? clear : read(hover ? '--ads-fancy-button-hover-sheen' : '--ads-fancy-button-sheen'),
    shade: flat ? clear : read(hover ? '--ads-fancy-button-hover-shade' : '--ads-fancy-button-shade'),
    ink: hover && style.getPropertyValue('--ads-button-hover-ink') ? read('--ads-button-hover-ink') : toRgba(style.color),
  }
}

/** Lowest label contrast over the label's line box, gradient included. axe cannot measure text on a gradient. */
function labelContrast(button: HTMLElement, { fill, sheen, shade, ink }: Look) {
  const box = button.getBoundingClientRect()
  const label = button.querySelector('.ads-button__label')!.getBoundingClientRect()
  const text = luminance(ink)
  return Math.min(...[label.top, label.bottom].map((y) => {
    const at = (y - box.top) / box.height
    const cover = sheen[3] * (1 - at) + shade[3] * at
    const surface = luminance([0, 1, 2].map((channel) =>
      sheen[channel] * sheen[3] * (1 - at) + shade[channel] * shade[3] * at + fill[channel] * (1 - cover)))
    return (Math.max(text, surface) + 0.05) / (Math.min(text, surface) + 0.05)
  }))
}

const themeLabels: Record<FancyButtonAppearance, string> = { primary: 'Continue', neutral: 'Open', error: 'Delete', basic: 'Cancel' }

export const ThemeSurfaces: Story = {
  name: 'Use readable colors in every theme',
  parameters: { ...gallery, pseudo, docs: { description: { story: 'Each theme shows the default row above the hover row. Every label keeps at least 4.5:1 contrast against the gradient behind it, in all four brands and both modes.' } } },
  render: () => <div className="fancy-story-themes">{(['blue', 'purple', 'orange', 'sky'] as const).flatMap((brand) =>
    (['light', 'dark'] as const).map((mode) => <div key={`${mode}-${brand}`} data-color-scope=""
      data-color-mode={mode} data-color-brand={brand} data-color-neutral="gray" className="fancy-story-theme">
      <h3>{mode} / {brand}</h3>
      {[undefined, 'fancy-story-hover'].map((state) => <div className="fancy-story-row" key={state ?? 'default'}>
        {fancyButtonAppearances.map((appearance) =>
          <FancyButton key={appearance} appearance={appearance} className={state} size="x-small">{themeLabels[appearance]}</FancyButton>)}
      </div>)}
    </div>))}</div>,
  play: async ({ canvasElement }) => {
    const buttons = [...canvasElement.querySelectorAll<HTMLElement>('.fancy-story-theme .ads-button:not(.fancy-story-hover)')]
    await expect(buttons).toHaveLength(32)
    for (const button of buttons) {
      const where = `${button.closest('.fancy-story-theme')!.querySelector('h3')!.textContent} ${button.textContent}`
      const [rest, hover] = [lookOf(button, 'default'), lookOf(button, 'hover')]
      await expect(labelContrast(button, rest), `${where}, default`).toBeGreaterThanOrEqual(4.5)
      await expect(labelContrast(button, hover), `${where}, hover`).toBeGreaterThanOrEqual(4.5)
      // White over white is not a visible hover, so Neutral needs its shade in dark mode.
      const visible = rest.fill.join() !== hover.fill.join() || hover.shade[3] > 0
        || (rest.sheen[3] !== hover.sheen[3] && luminance(rest.fill) < 0.9)
      await expect(visible, `${where}, hover is visible`).toBe(true)
    }
  },
}

export const ContractWarnings: Story = {
  name: 'Catch unsupported usage during development',
  parameters: { ...gallery, docs: { description: { story: 'TypeScript rejects most mistakes. In development the component also warns once per problem (console.warn, never a crash) and renders a safe result, for JavaScript callers and values that come from data. Production builds skip the checks.' } } },
  render: () => {
    // What an untyped caller might pass: Figma's own names and Button's props.
    const untyped = { appearance: 'destructive', size: '2x-small', visualStyle: 'ghost' } as unknown as Partial<FancyButtonProps>
    return <FancyButton {...untyped}>Continue</FancyButton>
  },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Continue' })
    await expect(button).toHaveClass('ads-fancy-button--primary', 'ads-button--size-medium', 'ads-button--visual-filled')

    await expect(getFancyButtonIssues({ children: 'Verify' })).toEqual([])
    await expect(getFancyButtonIssues({ children: 'Verify', appearance: 'basic', size: 'small', loading: true, loadingMessage: 'Verifying your code.' })).toEqual([])
    for (const bad of [
      { children: '' },
      { children: ' ' },
      {},
      { children: 'Verify', loading: true },
      { children: 'Verify', appearance: 'destructive' },
      { children: 'Verify', size: '2x-small' },
      { children: 'Verify', visualStyle: 'ghost' },
      { children: 'Verify', href: '/next' },
    ]) await expect(getFancyButtonIssues(bad)).toHaveLength(1)
  },
}
