import { useId, useRef, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, waitFor, within } from 'storybook/test'
import { Button, IconButton } from './Button'
import type { ButtonSize } from './Button'
import { buttonDefaultTables } from './Button.documentation'
import arrowLeft from './icons/arrow-left-s-line.svg'
import arrowRight from './icons/arrow-right-s-line.svg'
import fileCopy from './icons/file-copy-line.svg'
import './Button.stories.css'

const appearances = ['primary', 'neutral', 'error'] as const
const visualStyles = ['filled', 'stroke', 'lighter', 'ghost'] as const
const sizes = {
  medium: 'Medium (40 px)',
  small: 'Small (36 px)',
  'x-small': 'X-Small (32 px)',
  '2x-small': '2X-Small (28 px)',
} satisfies Record<ButtonSize, string>

const states = [
  { name: 'Default' },
  { name: 'Hover', className: 'button-story-hover' },
  { name: 'Focus-visible', className: 'button-story-focus' },
  { name: 'Disabled', disabled: true },
] as const

function ExampleIcon({ asset }: { asset: string }) {
  return <span className="button-story-icon" style={{ maskImage: `url("${asset}")` }} />
}

const icons = {
  None: null,
  'Arrow left': <ExampleIcon asset={arrowLeft} />,
  'Arrow right': <ExampleIcon asset={arrowRight} />,
  Copy: <ExampleIcon asset={fileCopy} />,
}

const iconControl = { control: 'select', options: Object.keys(icons) } as const

const meta = {
  title: 'Components/Button',
  component: Button,
  subcomponents: { IconButton },
  // Keep the project's visible a11y-todo policy for known Figma contrast issues.
  // Do not suppress the color-contrast rule: the Docs page records the failures.
  parameters: { layout: 'centered' },
  args: {
    appearance: 'primary',
    visualStyle: 'filled',
    size: 'medium',
    children: 'Save changes',
    disabled: false,
    loading: false,
    loadingMessage: 'Saving changes.',
    type: 'button',
    onClick: fn(),
  },
  argTypes: {
    appearance: { control: 'select', options: appearances, table: buttonDefaultTables.appearance },
    visualStyle: { control: 'select', options: visualStyles, table: buttonDefaultTables.visualStyle },
    size: { control: { type: 'select', labels: sizes }, options: Object.keys(sizes), table: buttonDefaultTables.size },
    disabled: { control: 'boolean', table: buttonDefaultTables.disabled },
    children: { control: 'text' },
    loading: { control: 'boolean', table: buttonDefaultTables.loading },
    loadingMessage: { control: 'text', table: buttonDefaultTables.loadingMessage },
    type: { control: 'select', options: ['button', 'submit', 'reset'], table: buttonDefaultTables.type },
    leadingIcon: { ...iconControl, mapping: icons },
    trailingIcon: { ...iconControl, mapping: icons },
  },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

const gallery = {
  layout: 'padded',
  controls: { disable: true },
}

/**
 * KNOWN ISSUE (tracked in DECISIONS.md, "Button contrast"): Figma's Error/Filled
 * (≈3.65:1), Error/Lighter (≈3.19:1) and Primary/Lighter (≈4.49:1) fall below
 * 4.5:1. Only stories that must reproduce those source colors disable the
 * color-contrast rule; every other rule, and every other story, stays at 'error'.
 */
const knownContrastIssue = { a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } } }

const pseudoStates = {
  hover: '.button-story-hover',
  focusVisible: '.button-story-focus',
}

export const Playground: Story = {
  parameters: {
    controls: {
      include: ['appearance', 'visualStyle', 'size', 'disabled', 'children', 'loading', 'loadingMessage', 'type', 'leadingIcon', 'trailingIcon'],
    },
    docs: { description: { story: 'Explore the real Button props. Defaults have a visible label and no icons; use the separate IconButton page for compact named actions.' } },
  },
  render: (args) => <Button {...args} />,
}

export const AppearancesAndStyles: Story = {
  parameters: { ...gallery, ...knownContrastIssue },
  render: () => (
    <div className="button-story-table-scroll">
      <table className="button-story-table">
        <caption>Button appearances and visual styles</caption>
        <thead>
          <tr>
            <th scope="col">Appearance</th>
            {visualStyles.map((style) => <th key={style} scope="col">{style}</th>)}
          </tr>
        </thead>
        <tbody>
          {appearances.map((appearance) => (
            <tr key={appearance}>
              <th scope="row">{appearance}</th>
              {visualStyles.map((visualStyle) => (
                <td key={visualStyle}><Button appearance={appearance} visualStyle={visualStyle}>Button</Button></td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ),
}

export const Sizes: Story = {
  parameters: gallery,
  render: () => (
    <div className="button-story-samples">
      {(Object.keys(sizes) as ButtonSize[]).map((size) => (
        <div className="button-story-sample" key={size}>
          <span>{sizes[size]}</span>
          <div className="button-story-pair">
            <Button size={size} leadingIcon={icons['Arrow left']} trailingIcon={icons['Arrow right']}>Button</Button>
            <IconButton size={size} icon={icons.Copy} aria-label="Copy" />
          </div>
        </div>
      ))}
    </div>
  ),
  play: async ({ canvas }) => {
    const heights = [40, 36, 32, 28]
    const buttons = canvas.getAllByRole('button')
    for (const [index, button] of buttons.entries()) {
      const height = heights[Math.floor(index / 2)]
      await expect(button.getBoundingClientRect().height).toBe(height)
      if (index % 2) await expect(button.getBoundingClientRect().width).toBe(height)
    }
  },
}

export const IconConfigurations: Story = {
  parameters: gallery,
  render: () => (
    <div className="button-story-samples">
      {[
        { name: 'Text only' },
        { name: 'Leading icon', leadingIcon: icons['Arrow left'] },
        { name: 'Trailing icon', trailingIcon: icons['Arrow right'] },
        { name: 'Both icons', leadingIcon: icons['Arrow left'], trailingIcon: icons['Arrow right'] },
      ].map(({ name, ...props }) => (
        <div key={name} className="button-story-sample">
          <span>{name}</span>
          <Button {...props}>Button</Button>
        </div>
      ))}
      <div className="button-story-sample">
        <span>Icon only</span>
        <IconButton icon={icons.Copy} aria-label="Copy" />
      </div>
    </div>
  ),
}

export const States: Story = {
  parameters: { ...gallery, pseudo: pseudoStates },
  render: () => (
    <div className="button-story-samples">
      {states.map(({ name, ...state }) => (
        <div key={name} className="button-story-sample">
          <span>{name}</span>
          <Button {...state} appearance="neutral" visualStyle="stroke">Button</Button>
        </div>
      ))}
    </div>
  ),
}

function VariantMatrix({ size }: { size: ButtonSize }) {
  return (
    <div className="button-story-table-scroll">
      <table className="button-story-table">
        <caption>Figma variant matrix · {sizes[size]}</caption>
        <thead>
          <tr>
            <th scope="col">Appearance</th>
            <th scope="col">Visual style</th>
            {states.map(({ name }) => <th key={name} scope="col">{name}</th>)}
          </tr>
        </thead>
        <tbody>
          {appearances.flatMap((appearance) => visualStyles.map((visualStyle) => (
            <tr key={`${appearance}-${visualStyle}`}>
              <td>{appearance}</td>
              <th scope="row">{visualStyle}</th>
              {states.map(({ name, ...state }) => {
                const props = { appearance, visualStyle, size, ...state }
                return (
                  <td key={name}>
                    <div className="button-story-pair">
                      <Button {...props} leadingIcon={icons['Arrow left']} trailingIcon={icons['Arrow right']}>Button</Button>
                      <IconButton {...props} icon={icons.Copy} aria-label="Copy" />
                    </div>
                  </td>
                )
              })}
            </tr>
          )))}
        </tbody>
      </table>
    </div>
  )
}

const matrix = { ...gallery, ...knownContrastIssue, pseudo: pseudoStates }

export const MatrixMedium: Story = {
  name: 'Figma Matrix · Medium',
  parameters: matrix,
  render: () => <VariantMatrix size="medium" />,
}

export const MatrixSmall: Story = {
  name: 'Figma Matrix · Small',
  parameters: matrix,
  render: () => <VariantMatrix size="small" />,
}

export const MatrixXSmall: Story = {
  name: 'Figma Matrix · X-Small',
  parameters: matrix,
  render: () => <VariantMatrix size="x-small" />,
}

export const Matrix2XSmall: Story = {
  name: 'Figma Matrix · 2X-Small',
  parameters: matrix,
  render: () => <VariantMatrix size="2x-small" />,
}

const onDisabledClick = fn()
const onIconClick = fn()

export const Interaction: Story = {
  parameters: gallery,
  render: ({ onClick }) => (
    <div className="button-story-samples">
      <Button onClick={onClick}>Continue</Button>
      <Button disabled onClick={onDisabledClick}>Unavailable</Button>
      <IconButton icon={icons.Copy} aria-label="Copy link" onClick={onIconClick} />
    </div>
  ),
  play: async ({ args, canvas, userEvent }) => {
    onDisabledClick.mockClear()
    onIconClick.mockClear()

    const button = canvas.getByRole('button', { name: 'Continue' })
    const disabled = canvas.getByRole('button', { name: 'Unavailable' })
    const iconButton = canvas.getByRole('button', { name: 'Copy link' })

    await expect(button).toHaveAttribute('type', 'button')
    await expect(disabled).toBeDisabled()
    await expect(iconButton).toHaveAccessibleName('Copy link')

    await userEvent.tab()
    await expect(button).toHaveFocus()
    await expect(button.matches(':focus-visible')).toBe(true)
    await expect(getComputedStyle(button).boxShadow).not.toBe('none')

    await userEvent.keyboard('{Enter}')
    await userEvent.keyboard(' ')
    await expect(args.onClick).toHaveBeenCalledTimes(2)

    await userEvent.tab()
    await expect(iconButton).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(onIconClick).toHaveBeenCalledOnce()

    await userEvent.click(button)
    await expect(args.onClick).toHaveBeenCalledTimes(3)

    await userEvent.click(disabled)
    await expect(onDisabledClick).not.toHaveBeenCalled()
  },
}

/** A decision example: meaning and emphasis are independent. */
export const ActionHierarchy: Story = {
  name: 'Choose meaning and emphasis',
  parameters: { ...gallery, docs: { description: { story: 'Save changes is the dominant productive action. Cancel supports it without competing. Ghost is for a local utility; Lighter is a tonal supporting option. These are contract examples, not evidence of a particular shipped product flow.' } } },
  render: () => <div className="button-guide">
    <h2>One clear next step</h2>
    <p>Use a dominant filled action with a quieter supporting action.</p>
    <div className="button-guide__actions">
      <Button appearance="neutral" visualStyle="stroke">Cancel</Button>
      <Button>Save changes</Button>
    </div>
    <div className="button-guide__supporting">
      <Button appearance="neutral" visualStyle="lighter">Preview changes</Button>
      <IconButton appearance="neutral" visualStyle="ghost" icon={icons.Copy} aria-label="Copy link" />
    </div>
    <p>A request failure belongs in feedback beside the form. Keep Save changes productive instead of turning it red.</p>
  </div>,
}

function DestructiveExample() {
  const dialog = useRef<HTMLDialogElement>(null)
  const title = useId()
  const description = useId()
  const [deleted, setDeleted] = useState(false)
  return <div className="button-guide">
    <h2>Confirm irreversible destruction</h2>
    <p>Deleting a workspace removes its files. Review the consequences before the final action.</p>
    <Button appearance="error" visualStyle="stroke" disabled={deleted} onClick={() => {
      if (!dialog.current) return
      dialog.current.returnValue = ''
      dialog.current.showModal()
    }}>Delete workspace</Button>
    <dialog ref={dialog} className="button-guide__dialog" aria-labelledby={title} aria-describedby={description}
      onCancel={(event) => { event.preventDefault(); event.currentTarget.close('cancel') }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') { event.preventDefault(); event.currentTarget.close('cancel') }
      }}
      onClose={(event) => { if (event.currentTarget.returnValue === 'delete') setDeleted(true) }}>
      <h2 id={title}>Delete Atlas workspace?</h2>
      <p id={description}>This permanently deletes Atlas workspace and all its files. This cannot be undone.</p>
      <div className="button-guide__actions">
        <Button appearance="neutral" visualStyle="stroke" onClick={() => dialog.current?.close('cancel')}>Cancel</Button>
        <Button appearance="error" onClick={() => dialog.current?.close('delete')}>Delete Atlas workspace</Button>
      </div>
    </dialog>
    <p role="status">{deleted ? 'Atlas workspace deleted.' : ''}</p>
    {deleted && <Button appearance="neutral" visualStyle="ghost" onClick={() => setDeleted(false)}>Reset example</Button>}
  </div>
}

export const DestructiveConfirmation: Story = {
  name: 'Confirm high-impact destruction',
  parameters: { ...gallery, ...knownContrastIssue, docs: { description: { story: 'Use confirmation for irreversible, bulk, account-wide, or other high-impact destruction. Name the affected resource and consequence. Cancel receives initial focus; Escape cancels. A reversible low-impact removal with working Undo can skip this dialog.' } } },
  render: () => <DestructiveExample />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const trigger = canvas.getByRole('button', { name: 'Delete workspace' })
    await userEvent.click(trigger)
    const dialog = canvas.getByRole('dialog', { name: 'Delete Atlas workspace?' })
    await expect(dialog).toBeVisible()
    await expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(dialog).not.toBeVisible())
    await expect(trigger).toHaveFocus()
    await userEvent.click(trigger)
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    await expect(trigger).toHaveFocus()
    await userEvent.click(trigger)
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete Atlas workspace' }))
    await waitFor(() => expect(canvasElement).toHaveTextContent('Atlas workspace deleted.'))
    await userEvent.click(canvas.getByRole('button', { name: 'Reset example' }))
    // A previous destructive return value must never turn Escape into confirmation.
    await userEvent.click(trigger)
    await userEvent.keyboard('{Escape}')
    await waitFor(() => expect(dialog).not.toBeVisible())
    await expect(trigger).not.toBeDisabled()
  },
}

const saveRequest = fn(async (_name: string, fail: boolean) => {
  await new Promise((resolve) => setTimeout(resolve, 650))
  if (fail) throw new Error('Your changes could not be saved. Try again.')
})

function AsyncSaveExample() {
  const nameId = useId()
  const errorId = useId()
  const inFlight = useRef(false)
  const [name, setName] = useState('Atlas')
  const [loading, setLoading] = useState(false)
  const [fail, setFail] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  return <div className="button-guide">
    <h2>Save once and report the outcome</h2>
    <form aria-label="Project settings" onSubmit={async (event) => {
      event.preventDefault()
      if (inFlight.current) return
      inFlight.current = true
      setLoading(true)
      setError('')
      setStatus('')
      try {
        await saveRequest(name, fail)
        setStatus('Changes saved.')
      } catch (failure) {
        setError(failure instanceof Error ? failure.message : 'Your changes could not be saved. Try again.')
      } finally {
        inFlight.current = false
        setLoading(false)
      }
    }}>
      <label htmlFor={nameId}>Project name</label>
      <input id={nameId} value={name} readOnly={loading} onChange={(event) => setName(event.target.value)} aria-describedby={error ? errorId : undefined} />
      {error && <p id={errorId} role="alert">{error}</p>}
      <Button type="submit" loading={loading} loadingMessage="Saving changes.">Save changes</Button>
      <p role="status">{status}</p>
    </form>
    <fieldset className="button-guide__scenario"><legend>Example scenario</legend>
      <label><input type="checkbox" checked={fail} disabled={loading} onChange={(event) => setFail(event.target.checked)} /> Simulate a failed request</label>
    </fieldset>
  </div>
}

export const AsyncSubmission: Story = {
  name: 'Save asynchronously without duplicate requests',
  parameters: { ...gallery, docs: { description: { story: 'The form sets loading before awaiting work and uses a synchronous ref guard for every submission path. Try repeated clicks, Enter, or Space during loading. The spinner keeps the button width and accessible name; failures keep the entered value and allow retry. Use the scenario control to try failure.' } } },
  render: () => <AsyncSaveExample />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    saveRequest.mockClear()
    const button = canvas.getByRole('button', { name: 'Save changes' })
    const form = canvas.getByRole('form', { name: 'Project settings' }) as HTMLFormElement
    const input = canvas.getByRole('textbox', { name: 'Project name' })
    await userEvent.clear(input)
    await userEvent.type(input, 'My project')
    const before = button.getBoundingClientRect()
    await userEvent.click(button)
    await expect(button).toHaveAttribute('aria-busy', 'true')
    await expect(button).toHaveAttribute('aria-disabled', 'true')
    await expect(button).not.toBeDisabled()
    await expect(button).toHaveFocus()
    await expect(button).toHaveAccessibleName('Save changes')
    await expect(button.getBoundingClientRect().width).toBe(before.width)
    await expect(button.getBoundingClientRect().height).toBe(before.height)
    button.click()
    form.requestSubmit()
    await userEvent.keyboard('{Enter} ')
    await expect(saveRequest).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(canvasElement).toHaveTextContent('Changes saved.'))
    await expect(button).not.toHaveAttribute('aria-busy')
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Simulate a failed request' }))
    await userEvent.click(button)
    await expect(await canvas.findByRole('alert')).toHaveTextContent('Your changes could not be saved. Try again.')
    await expect(input).toHaveValue('My project')
    await expect(button).not.toHaveAttribute('aria-busy')
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Simulate a failed request' }))
    await userEvent.click(button)
    await waitFor(() => expect(canvasElement).toHaveTextContent('Changes saved.'))
    await expect(saveRequest).toHaveBeenCalledTimes(3)
  },
}

export const LongLabels: Story = {
  name: 'Keep complete labels at narrow widths',
  parameters: { ...gallery, docs: { description: { story: 'Stack the actions when space is limited. The full label wraps and grows above its size minimum; it never truncates or shrinks its font. This includes a long unbroken word and both icon slots, so translated text stays within the container.' } } },
  render: () => <div className="button-guide button-guide--narrow">
    <h2>Keep the action understandable</h2>
    <div className="button-guide__stack">
      <Button leadingIcon={icons['Arrow left']} trailingIcon={icons['Arrow right']}>Save changes and notify every workspace member</Button>
      <Button appearance="neutral" visualStyle="stroke">ZurArbeitsbereichsverwaltungZurückkehren</Button>
    </div>
  </div>,
  play: async ({ canvas }) => {
    for (const button of canvas.getAllByRole('button')) {
      const label = button.querySelector<HTMLElement>('.ads-button__label')!
      await expect(button.getBoundingClientRect().height).toBeGreaterThan(40)
      await expect(button.scrollWidth).toBeLessThanOrEqual(button.clientWidth)
      await expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth)
      await expect(getComputedStyle(label).fontSize).toBe('14px')
      await expect(getComputedStyle(label).textOverflow).not.toBe('ellipsis')
    }
  },
}

const blockedClick = fn()
const blockedCapture = fn()
export const LoadingAndUnavailable: Story = {
  name: 'Distinguish pending from unavailable',
  parameters: { ...gallery, docs: { description: { story: 'Loading describes work already in progress and remains focusable. Native disabled describes an unavailable action and skips the tab order. aria-disabled alone also blocks this component, while keeping it discoverable in the tab order; explain why in adjacent text.' } } },
  render: () => <div className="button-guide">
    <p>Saving is pending. Publishing is unavailable until the required information is complete.</p>
    <div className="button-guide__actions">
      <Button loading loadingMessage="Saving changes." onClick={blockedClick} onClickCapture={blockedCapture}>Save changes</Button>
      <Button disabled>Publish project</Button>
      <Button appearance="neutral" visualStyle="stroke" aria-disabled="true" onClick={blockedClick}>Export report</Button>
    </div>
    <p>Export becomes available when a report has been generated.</p>
  </div>,
  play: async ({ canvas, userEvent }) => {
    blockedClick.mockClear()
    blockedCapture.mockClear()
    const busy = canvas.getByRole('button', { name: 'Save changes' })
    const unavailable = canvas.getByRole('button', { name: 'Export report' })
    busy.focus()
    await userEvent.keyboard('{Enter} ')
    await userEvent.click(busy)
    busy.click()
    await expect(blockedClick).not.toHaveBeenCalled()
    await expect(blockedCapture).not.toHaveBeenCalled()
    await userEvent.tab()
    await expect(unavailable).toHaveFocus()
    await userEvent.keyboard('{Enter} ')
    await userEvent.click(unavailable)
    await expect(blockedClick).not.toHaveBeenCalled()
  },
}
