import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, waitFor, within } from 'storybook/test'
import { Button, IconButton, Icon } from '@joseebasanta/agentic-design-system'
import type { ButtonSize } from '@joseebasanta/agentic-design-system'
import { buttonDefaults } from './Button.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { DeleteWorkspaceDialog, SaveSettingsForm } from './examples'
import './Button.stories.css'

const buttonDefaultTables = argTableFromDefaults(buttonDefaults)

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

const icons = {
  None: null,
  'Arrow left': <Icon name="arrow-left-s-line" size={20} />,
  'Arrow right': <Icon name="arrow-right-s-line" size={20} />,
  Copy: <Icon name="file-copy-line" size={20} />,
}

const iconControl = { control: 'select', options: Object.keys(icons) } as const

const meta = {
  title: 'Components/Button/Button',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-button',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['stable', 'actions'],
  component: Button,
  subcomponents: { IconButton },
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
    fullWidth: false,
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
    fullWidth: { control: 'boolean', table: buttonDefaultTables.fullWidth },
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

/** Try every prop. By default the button is medium, primary and filled, with no icons. */
export const Playground: Story = {
  tags: ['!manifest'],
  parameters: {
    controls: {
      include: ['appearance', 'visualStyle', 'size', 'disabled', 'children', 'loading', 'loadingMessage', 'type', 'fullWidth', 'leadingIcon', 'trailingIcon'],
    },
  },
  render: (args) => <Button {...args} />,
}

/**
 * Use one filled button for the main action and quieter ones beside it. Save changes leads. Cancel
 * is `stroke`, Preview is `lighter`, and the icon-only utility is `ghost`.
 */
export const ActionHierarchy: Story = {
  name: 'Choose the emphasis',
  parameters: gallery,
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

const saveRequest = fn(async (_name: string, fail: boolean) => {
  await new Promise((resolve) => setTimeout(resolve, 650))
  if (fail) throw new Error('Your changes could not be saved. Try again.')
})

/**
 * Set `loading` before you await, so the form is sent only once. The button keeps its size, name
 * and focus. If saving fails, the form keeps the value and shows the error nearby; the button
 * stays primary. Copy `examples/SaveSettingsForm.tsx`: it is an example, not a package export.
 */
export const AsyncSubmission: Story = {
  name: 'Save a form',
  parameters: gallery,
  render: function SaveExample() {
    const [fail, setFail] = useState(false)
    return <div className="button-guide">
      <h2>Save once and report the outcome</h2>
      <SaveSettingsForm saveChanges={(name) => saveRequest(name, fail)} />
      <fieldset className="button-guide__scenario"><legend>Example scenario</legend>
        <label><input type="checkbox" checked={fail} onChange={(event) => setFail(event.target.checked)} /> Simulate a failed request</label>
      </fieldset>
    </div>
  },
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

/**
 * Ask before deleting something that cannot be undone. Name what will be deleted. Cancel gets
 * focus first, and Escape cancels. Small removals with a working Undo don't need a dialog. Copy
 * `examples/DeleteWorkspaceDialog.tsx`: it is an example, not a package export.
 */
export const DestructiveConfirmation: Story = {
  name: 'Confirm a deletion',
  parameters: { ...gallery, ...knownContrastIssue },
  render: function DeleteExample() {
    const [deleted, setDeleted] = useState(false)
    return <div className="button-guide">
      <h2>Confirm irreversible destruction</h2>
      <p>Deleting a workspace removes its files. Review the consequences before the final action.</p>
      <DeleteWorkspaceDialog workspace="Atlas" onDelete={() => setDeleted(true)} />
      <p role="status">{deleted ? 'Atlas workspace deleted.' : ''}</p>
      {deleted && <Button appearance="neutral" visualStyle="ghost" onClick={() => setDeleted(false)}>Reset example</Button>}
    </div>
  },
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

const blockedClick = fn()

const blockedCapture = fn()

/**
 * Use `loading` while work is running, and `disabled` when the action is not available yet.
 * Loading keeps keyboard focus. Disabled leaves the tab order, so explain why nearby. Use
 * `aria-disabled` alone to block the action but keep it reachable by keyboard.
 */
export const LoadingAndUnavailable: Story = {
  name: 'Loading or disabled',
  parameters: gallery,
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

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

export const AppearancesAndStyles: Story = {
  tags: ['test-only', '!manifest'],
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
  tags: ['test-only', '!manifest'],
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
  tags: ['test-only', '!manifest'],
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
  tags: ['test-only', '!manifest'],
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
  tags: ['test-only', '!manifest'],
  parameters: matrix,
  render: () => <VariantMatrix size="medium" />,
}

export const MatrixSmall: Story = {
  name: 'Figma Matrix · Small',
  tags: ['test-only', '!manifest'],
  parameters: matrix,
  render: () => <VariantMatrix size="small" />,
}

export const MatrixXSmall: Story = {
  name: 'Figma Matrix · X-Small',
  tags: ['test-only', '!manifest'],
  parameters: matrix,
  render: () => <VariantMatrix size="x-small" />,
}

export const Matrix2XSmall: Story = {
  name: 'Figma Matrix · 2X-Small',
  tags: ['test-only', '!manifest'],
  parameters: matrix,
  render: () => <VariantMatrix size="2x-small" />,
}

const onDisabledClick = fn()

const onIconClick = fn()

export const Interaction: Story = {
  tags: ['test-only', '!manifest'],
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

/**
 * Stack the actions when space is limited. The full label wraps and grows above its size minimum;
 * it never truncates or shrinks its font. This includes a long unbroken word and both icon slots,
 * so translated text stays within the container.
 */
export const LongLabels: Story = {
  name: 'Keep complete labels at narrow widths',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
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
