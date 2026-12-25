import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { CompactButton, Icon } from '@joseebasanta/agentic-design-system'
import type { CompactButtonProps, CompactButtonSize } from '@joseebasanta/agentic-design-system'
import { compactButtonDefaults } from './CompactButton.defaults'
import { compactButtonAppearances, compactButtonSizes, compactButtonVisualStyles, getCompactButtonIssues } from './CompactButton.contract'
import { argTableFromDefaults } from '../../storybook/argTable'
import { AttachmentList, CollapsibleSection, SeatStepper } from './examples'
import './CompactButton.stories.css'

const defaultTables = argTableFromDefaults(compactButtonDefaults)

const icons = {
  Close: <Icon name="close-line" />,
  More: <Icon name="more-2-line" />,
  Add: <Icon name="add-line" />,
  'Arrow down': <Icon name="arrow-down-s-line" />,
}

const sizeLabels = { large: 'Large (24 px)', medium: 'Medium (20 px)' } satisfies Record<CompactButtonSize, string>

const meta = {
  title: 'Components/CompactButton',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'actions'],
  component: CompactButton,
  parameters: { layout: 'centered' },
  args: {
    icon: icons.Close,
    'aria-label': 'Close tip',
    appearance: compactButtonDefaults.appearance,
    visualStyle: compactButtonDefaults.visualStyle,
    size: compactButtonDefaults.size,
    fullRadius: compactButtonDefaults.fullRadius,
    disabled: compactButtonDefaults.disabled,
    type: compactButtonDefaults.type,
    onClick: fn(),
  },
  argTypes: {
    icon: { control: 'select', options: Object.keys(icons), mapping: icons },
    'aria-label': { control: 'text' },
    appearance: { control: 'inline-radio', options: compactButtonAppearances, table: defaultTables.appearance },
    visualStyle: { control: 'inline-radio', options: compactButtonVisualStyles, table: defaultTables.visualStyle },
    size: { control: { type: 'inline-radio', labels: sizeLabels }, options: compactButtonSizes, table: defaultTables.size },
    fullRadius: { control: 'boolean', table: defaultTables.fullRadius },
    'aria-expanded': { control: 'boolean' },
    'aria-pressed': { control: 'boolean' },
    disabled: { control: 'boolean', table: defaultTables.disabled },
    'aria-disabled': { control: 'boolean' },
    type: { control: 'select', options: ['button', 'submit', 'reset'], table: defaultTables.type },
    onClick: { control: false },
  },
} satisfies Meta<typeof CompactButton>
export default meta
type Story = StoryObj<typeof meta>

const gallery = { layout: 'padded', controls: { disable: true } }

/** Try every prop. By default the button is ghost and large, with 6 px corners. */
export const Playground: Story = { tags: ['!manifest'] }

/**
 * Put it in a row to act on that one item. Say which item in the name, because every row has the
 * same icon. Copy `examples/AttachmentList.tsx`: it is an example, not a package export. It also
 * moves focus when a row disappears.
 */
export const ActOnOneItem: Story = {
  name: 'Remove an item from a list',
  parameters: gallery,
  render: () => <AttachmentList files={['brief.pdf', 'budget.xlsx', 'logo.svg']} />,
}

/**
 * Set `aria-expanded` when the button opens something. It gives the active look and tells screen
 * readers the state, so they always agree. Copy `examples/CollapsibleSection.tsx`: it is an
 * example, not a package export.
 */
export const ExpandASection: Story = {
  name: 'Open and close a section',
  parameters: gallery,
  render: () => <CollapsibleSection title="Payment details">Visa ending in 4242. Renews on 1 March.</CollapsibleSection>,
  play: async ({ canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Payment details' })
    const content = canvas.getByText(/Visa ending/)
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await expect(content).not.toBeVisible()
    await userEvent.click(button)
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await expect(content).toBeVisible()
    await userEvent.click(button)
    await expect(content).not.toBeVisible()
  },
}

/**
 * Use `aria-disabled` when pressing the button is what makes it unavailable, as at the limits of a
 * stepper. Plain `disabled` would drop keyboard focus. Copy `examples/SeatStepper.tsx`: it is an
 * example, not a package export.
 */
export const StepAValue: Story = {
  name: 'Step a number',
  parameters: gallery,
  render: () => <SeatStepper min={1} max={5} />,
  play: async ({ canvas, userEvent }) => {
    const remove = canvas.getByRole('button', { name: 'Remove a seat' })
    await userEvent.click(remove)
    await expect(canvas.getByRole('status')).toHaveTextContent('1')
    await expect(remove).toHaveAttribute('aria-disabled', 'true')
    await expect(remove).toHaveFocus()
    await userEvent.keyboard('{Enter} ')
    await userEvent.click(remove)
    await expect(canvas.getByRole('status')).toHaveTextContent('1')
    await userEvent.click(canvas.getByRole('button', { name: 'Add a seat' }))
    await expect(remove).not.toHaveAttribute('aria-disabled', 'true')
  },
}

/** Choose by the surface behind the button. Ghost is right most of the time. */
export const ChooseAStyle: Story = {
  name: 'Choose a style',
  parameters: gallery,
  render: () => <div className="compact-story-choices">
    <div className="compact-story-surface compact-story-surface--white"><CompactButton icon={icons.Close} aria-label="Close tip" /></div>
    <p><strong>ghost</strong>: inside a card, dialog, row or field. The usual choice.</p>
    <div className="compact-story-surface compact-story-surface--white"><CompactButton visualStyle="stroke" icon={icons['Arrow down']} aria-label="Show payment details" /></div>
    <p><strong>stroke</strong>: must be noticed on its own, such as a toggle beside a heading.</p>
    <div className="compact-story-surface compact-story-surface--gray"><CompactButton visualStyle="raised" icon={icons.Add} aria-label="Add filter" /></div>
    <p><strong>raised</strong>: on a gray surface, where ghost would look flat.</p>
    <div className="compact-story-surface compact-story-surface--dark"><CompactButton appearance="inverse" icon={icons.Close} aria-label="Close announcement" /></div>
    <p><strong>inverse</strong>: on a surface that stays dark or colored in both modes.</p>
  </div>,
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

/** Removing rows moves focus to the next button, then the previous one, then the title. */
export const RemovalFocus: Story = {
  name: 'Keep focus when a row disappears',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: ActOnOneItem.render,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Remove budget.xlsx' }))
    await expect(canvas.queryByText('budget.xlsx')).not.toBeInTheDocument()
    await expect(canvas.getByRole('button', { name: 'Remove logo.svg' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(canvas.getByRole('button', { name: 'Remove brief.pdf' })).toHaveFocus()
    await userEvent.keyboard(' ')
    await expect(canvas.getByRole('heading', { name: 'Attachments (0)' })).toHaveFocus()
  },
}

const allowedClick = fn()
const blockedClick = fn()

/** Keyboard use, focus outline, native type, and the two ways to make the action unavailable. */
export const Behavior: Story = {
  name: 'Keyboard, focus and unavailable',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <form className="compact-story-row" onSubmit={(event) => { event.preventDefault(); blockedClick() }}>
    <CompactButton icon={icons.More} aria-label="More actions" className="custom" data-testid="more" onClick={allowedClick} />
    <CompactButton icon={icons.Add} aria-label="Add" disabled onClick={blockedClick} />
    <CompactButton icon={icons.Close} aria-label="Remove" type="submit" aria-disabled="true" onClick={blockedClick} />
  </form>,
  play: async ({ canvas, userEvent }) => {
    allowedClick.mockClear()
    blockedClick.mockClear()
    const more = canvas.getByRole('button', { name: 'More actions' })
    const remove = canvas.getByRole('button', { name: 'Remove' })
    await expect(more).toHaveAttribute('type', 'button')
    await expect(more).toHaveClass('ads-compact-button', 'custom')
    await expect(more.querySelector('.ads-compact-button__icon')).toHaveAttribute('aria-hidden', 'true')

    await userEvent.tab()
    await expect(more).toHaveFocus()
    const style = getComputedStyle(more)
    await expect([style.outlineStyle, style.outlineWidth, style.outlineOffset]).toEqual(['solid', '2px', '2px'])
    await userEvent.keyboard('{Enter} ')
    await expect(allowedClick).toHaveBeenCalledTimes(2)

    await userEvent.tab()
    await expect(remove).toHaveFocus()
    await userEvent.keyboard('{Enter} ')
    await userEvent.click(remove)
    canvas.getByRole('button', { name: 'Add' }).click()
    await expect(blockedClick).not.toHaveBeenCalled()
  },
}

/** Figma dimensions, whatever size the icon was given, and a 24 px target at both sizes. */
export const Sizes: Story = {
  name: 'Sizes and click area',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="compact-story-row">{compactButtonSizes.flatMap((size) => [false, true].map((fullRadius) =>
    <CompactButton key={`${size}-${fullRadius}`} size={size} fullRadius={fullRadius} visualStyle="stroke"
      icon={<Icon name="close-line" size={fullRadius ? 16 : 24} />} aria-label={`${size} ${fullRadius ? 'round' : 'soft'}`} />))}</div>,
  play: async ({ canvas }) => {
    for (const [index, button] of canvas.getAllByRole('button').entries()) {
      const [box, icon] = index < 2 ? [24, 20] : [20, 18]
      const rect = button.getBoundingClientRect()
      await expect([rect.width, rect.height]).toEqual([box, box])
      const glyph = button.querySelector('.ads-icon')!.getBoundingClientRect()
      await expect([glyph.width, glyph.height]).toEqual([icon, icon])
      await expect(glyph.left - rect.left).toBe((box - icon) / 2)
      await expect(getComputedStyle(button).borderTopLeftRadius).toBe(index % 2 ? '999px' : '6px')

      // The pointer still hits the button at the edges of a centered 24 px square.
      const [x, y] = [rect.left + rect.width / 2, rect.top + rect.height / 2]
      for (const [dx, dy] of [[-11.5, 0], [11.5, 0], [0, -11.5], [0, 11.5]]) {
        await expect(document.elementFromPoint(x + dx, y + dy)).toBe(button)
      }
    }
  },
}

const looks = [
  { name: 'stroke', props: { visualStyle: 'stroke' } },
  { name: 'ghost', props: { visualStyle: 'ghost' } },
  { name: 'raised', props: { visualStyle: 'raised' } },
  { name: 'inverse', props: { appearance: 'inverse' } },
] as const

const states = [
  { name: 'Default' },
  { name: 'Hover', className: 'compact-story-hover' },
  { name: 'Focus-visible', className: 'compact-story-focus' },
  { name: 'Active', 'aria-expanded': true },
  { name: 'Disabled', disabled: true },
] as const

const pseudo = { hover: '.compact-story-hover', focusVisible: '.compact-story-focus' }

/** All 64 Figma variants, plus the focus state Figma does not have. */
export const StateMatrix: Story = {
  name: 'Figma Matrix · styles, sizes, radius and states',
  tags: ['test-only', '!manifest'],
  parameters: { ...gallery, pseudo },
  render: () => <div className="compact-story-table-scroll"><table className="compact-story-table">
    <caption>Compact Button [1.1]</caption>
    <thead><tr><th scope="col">Style</th><th scope="col">Size</th>{states.map(({ name }) => <th scope="col" key={name}>{name}</th>)}</tr></thead>
    <tbody>{looks.flatMap(({ name: look, props }) => compactButtonSizes.map((size) =>
      <tr key={`${look}-${size}`} data-appearance={look}>
        <th scope="row">{look}</th><th scope="row">{size}</th>
        {states.map(({ name, ...state }) => <td key={name}><div className="compact-story-row">
          {[false, true].map((fullRadius) => <CompactButton key={String(fullRadius)} {...props} {...state} size={size} fullRadius={fullRadius}
            icon={icons.Close} aria-label={`${look} ${size} ${name} ${fullRadius ? 'round' : 'soft'}`} />)}
        </div></td>)}
      </tr>))}</tbody>
  </table></div>,
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('button')).toHaveLength(80)
  },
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

function over(top: RGBA, below: RGBA): RGBA {
  return [0, 1, 2].map((channel) => top[channel] * top[3] + below[channel] * (1 - top[3])).concat(1) as RGBA
}

function luminance(rgb: readonly number[]) {
  const [r, g, b] = rgb.map((value) => value / 255).map((c) => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Every icon keeps at least 3:1 contrast in both modes and neutrals. axe does not check icons. */
export const ThemeSurfaces: Story = {
  name: 'Use readable icons in every theme',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="compact-story-themes">{(['gray', 'slate'] as const).flatMap((neutral) =>
    (['light', 'dark'] as const).map((mode) => <div key={`${mode}-${neutral}`} className="compact-story-theme"
      data-color-scope="" data-color-mode={mode} data-color-brand="blue" data-color-neutral={neutral}>
      <h3>{mode} / {neutral}</h3>
      {(['white', 'gray', 'dark'] as const).map((surface) =>
        <div key={surface} className={`compact-story-row compact-story-surface--${surface}`}>
          {looks.filter(({ name }) => (name === 'inverse') === (surface === 'dark')).flatMap(({ name, props }) => [
            <CompactButton key={name} {...props} icon={icons.More} aria-label={`${name} on ${surface}`} />,
            <CompactButton key={`${name}-active`} {...props} aria-pressed icon={icons.More} aria-label={`${name} active on ${surface}`} />,
          ])}
        </div>)}
    </div>))}</div>,
  play: async ({ canvasElement }) => {
    const buttons = [...canvasElement.querySelectorAll<HTMLElement>('.ads-compact-button')]
    await expect(buttons).toHaveLength(56)
    for (const button of buttons) {
      const style = getComputedStyle(button)
      const surface = toRgba(getComputedStyle(button.parentElement!).backgroundColor)
      const read = (name: string) => toRgba(style.getPropertyValue(name))
      for (const [state, ink, fill] of [
        ['now', toRgba(style.color), toRgba(style.backgroundColor)],
        // The pseudo-states addon forces :hover only after play ends, so read its variables.
        ['hover', read('--ads-compact-button-hover-ink'), read('--ads-compact-button-hover-bg')],
      ] as const) {
        const [a, b] = [luminance(ink), luminance(over(fill, surface))]
        const where = `${button.closest('.compact-story-theme')!.querySelector('h3')!.textContent}: ${button.getAttribute('aria-label')}, ${state}`
        await expect((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), where).toBeGreaterThanOrEqual(3)
      }
    }
  },
}

/** Development warnings for JavaScript callers and values that come from data. */
export const ContractWarnings: Story = {
  name: 'Catch unsupported usage during development',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => {
    // What an untyped caller might pass: Figma's own names and other buttons' props.
    const untyped = { visualStyle: 'white', size: 'x-small', active: true, loading: true, href: '/next' } as unknown as Partial<CompactButtonProps>
    const inverse = { appearance: 'inverse', visualStyle: 'stroke' } as unknown as Partial<CompactButtonProps>
    return <div className="compact-story-row">
      <CompactButton icon={icons.Close} aria-label="Close" {...(untyped as object)} />
      <CompactButton icon={icons.Close} aria-label="Dismiss" {...(inverse as object)} />
    </div>
  },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Close' })
    await expect(button).toHaveClass('ads-compact-button--neutral', 'ads-compact-button--ghost', 'ads-compact-button--large')
    for (const attribute of ['active', 'loading', 'href']) await expect(button).not.toHaveAttribute(attribute)
    await expect(canvas.getByRole('button', { name: 'Dismiss' })).toHaveClass('ads-compact-button--inverse', 'ads-compact-button--ghost')

    const good = { 'aria-label': 'Close tip', icon: icons.Close }
    await expect(getCompactButtonIssues(good)).toEqual([])
    await expect(getCompactButtonIssues({ ...good, appearance: 'inverse', visualStyle: 'ghost', size: 'medium' })).toEqual([])
    for (const bad of [
      { 'aria-label': undefined },
      { 'aria-label': ' ' },
      { icon: null },
      { children: 'Close' },
      { appearance: 'modifiable' },
      { visualStyle: 'white' },
      { appearance: 'inverse', visualStyle: 'stroke' },
      { size: 'small' },
      { active: true },
      { loading: true },
      { href: '/next' },
    ]) await expect(getCompactButtonIssues({ ...good, ...bad })).toHaveLength(1)
  },
}
