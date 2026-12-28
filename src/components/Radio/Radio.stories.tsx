import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, spyOn } from 'storybook/test'
import { Badge, Checkbox, CheckboxCard, Icon, LinkButton, Radio, RadioCard, RadioGroup } from '@joseebasanta/agentic-design-system'
import { getRadioCardIssues, getRadioGroupIssues, getRadioIssues, radioControlPositions } from './Radio.contract'
import { radioDefaults } from './Radio.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { ExportFile, ReportMessage } from './examples'
import './Radio.stories.css'

const defaultTables = argTableFromDefaults(radioDefaults)

const meta = {
  title: 'Components/Radio/Radio',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-radio',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'forms'],
  component: Radio,
  parameters: { layout: 'centered' },
  args: {
    value: 'in-person',
    label: 'In person',
    sublabel: '(Up to 40 people)',
    disabled: radioDefaults.disabled,
    controlPosition: radioDefaults.controlPosition,
  },
  argTypes: {
    disabled: { control: 'boolean', table: defaultTables.disabled },
    controlPosition: { control: 'inline-radio', options: radioControlPositions, table: defaultTables.controlPosition },
    badge: { control: false },
    actions: { control: false },
  },
} satisfies Meta<typeof Radio>
export default meta
type Story = StoryObj<typeof meta>

const gallery = { layout: 'padded', controls: { disable: true } }

/** Try every prop on the first option. */
export const Playground: Story = {
  tags: ['!manifest'],
  render: (args) => (
    <RadioGroup label="Event type" defaultValue="online" className="radio-story-stack">
      <Radio {...args} />
      <Radio value="online" label="Online" sublabel="(No limit)" controlPosition={args.controlPosition} />
    </RadioGroup>
  ),
}

/**
 * Ask one question and explain each answer in a sentence. Nothing is chosen at the start, so the
 * answer is really theirs; an error says what is missing. Copy `examples/ReportMessage.tsx`: it is
 * an example, not a package export.
 */
export const AskForAReason: Story = {
  name: 'Ask for a reason',
  parameters: gallery,
  render: () => <ReportMessage onReport={fn()} />,
  play: async ({ canvas, userEvent }) => {
    const group = canvas.getByRole('radiogroup', { name: 'Why are you reporting this message?' })
    await expect(group).toHaveAttribute('aria-required', 'true')
    const [spam, harassment, rules] = canvas.getAllByRole('radio')
    await expect(spam).toHaveAccessibleName('Spam')
    await expect(spam).toHaveAccessibleDescription('Ads or messages nobody asked for.')

    await userEvent.click(canvas.getByRole('button', { name: 'Report message' }))
    await expect(group).toHaveAttribute('aria-invalid', 'true')
    await expect(group).toHaveAccessibleDescription('Choose a reason, so we know what to look at.')
    await expect(spam).toHaveFocus()

    await userEvent.keyboard(' ')
    await expect(spam).toBeChecked()
    await expect(group).not.toHaveAttribute('aria-invalid')
    await userEvent.keyboard('{ArrowDown}')
    await expect(harassment).toBeChecked()
    await expect(harassment).toHaveFocus()
    await expect(spam).not.toBeChecked()
    // The arrow keys go around.
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    await expect(spam).toBeChecked()
    await userEvent.click(canvas.getByText('It breaks the rules of this community.'))
    await expect(rules).toBeChecked()
    // One stop with Tab for the whole group.
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'Report message' })).toHaveFocus()
  },
}

const exported = fn()

/**
 * In a plain form, give the group a `name` and a `defaultValue`; the form reads the answer. Add a
 * badge to something new and a link where people need more. Copy `examples/ExportFile.tsx`: it is an
 * example, not a package export.
 */
export const InAForm: Story = {
  name: 'In a form, with a badge and a link',
  parameters: gallery,
  beforeEach: () => { exported.mockClear() },
  render: () => <ExportFile onExport={exported} />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByRole('radiogroup', { name: 'File format' })).toHaveAccessibleDescription('You get all the rows you can see now.')
    const csv = canvas.getByRole('radio', { name: 'CSV (For spreadsheets)' })
    const json = canvas.getByRole('radio', { name: 'JSON (For developers) New' })
    await expect(csv).toBeChecked()
    const link = canvas.getByRole('link', { name: 'See the fields' })
    await expect(link.closest('label')).toBeNull()
    link.addEventListener('click', (event) => event.preventDefault())
    await userEvent.click(link)
    await expect(csv).toBeChecked()
    await userEvent.click(canvas.getByText('JSON'))
    await expect(json).toBeChecked()
    await userEvent.click(canvas.getByRole('button', { name: 'Export' }))
    await expect(exported).toHaveBeenCalledWith('json')
    // The browser keeps the answer, so a reset goes back to the first one.
    canvasElement.querySelector('form')!.reset()
    await expect(csv).toBeChecked()
    await expect(json).not.toBeChecked()
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

const states = ['default', 'hover', 'focus', 'disabled'] as const

/** Hover and focus are forced for review. */
export const StateMatrix: Story = {
  name: 'Figma Matrix · states',
  tags: ['test-only', '!manifest'],
  parameters: {
    ...gallery,
    pseudo: { hover: '.radio-story-hover', focusVisible: '.radio-story-focus .ads-radio__input' },
  },
  render: () => <>
    {states.map((state) => (
      <RadioGroup key={state} aria-label={state} defaultValue="on" disabled={state === 'disabled'}>
        <div className="radio-story-matrix">
          <Radio value="off" label={`Off · ${state}`} className={`radio-story-${state}`} />
          <Radio value="on" label={`On · ${state}`} className={`radio-story-${state}`} />
        </div>
      </RadioGroup>
    ))}
  </>,
  play: async ({ canvasElement }) => {
    const size = (selector: string) => Math.round(canvasElement.querySelector(selector)!.getBoundingClientRect().width)
    await expect(size('.ads-radio__control')).toBe(20)
    const circle = canvasElement.querySelector('.ads-radio__circle')!
    await expect(size('.ads-radio__circle')).toBe(16)
    await expect(getComputedStyle(circle, '::before').width).toBe('13px')
    await expect(getComputedStyle(circle, '::after').width).toBe('8px')
  },
}

/** Radio Label in Figma: with and without a description, the circle at the start and at the end. */
export const LabelMatrix: Story = {
  name: 'Figma Matrix · badge, link and side',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="radio-story-labels">
    {[undefined, 'Insert the radio description here.'].flatMap((description) => ['off', 'on'].flatMap((chosen) => radioControlPositions.map((position) => (
      <RadioGroup key={`${description}-${chosen}-${position}`} aria-label={`${chosen} ${position} ${description ?? ''}`} defaultValue={chosen}>
        <Radio value="on" label="Label" sublabel="(Sublabel)" description={description} controlPosition={position}
          badge={<Badge size="small" color="blue" visualStyle="light">New</Badge>}
          actions={description && <LinkButton size="small" href="#more">Link Button</LinkButton>} />
      </RadioGroup>
    ))))}
    <RadioGroup aria-label="Disabled" defaultValue="on">
      <Radio value="on" label="Disabled" badge={<Badge size="small" color="blue">New</Badge>} disabled />
    </RadioGroup>
    <RadioGroup aria-label="Long">
      <Radio value="on" label="A long label that needs more than one line at the end of a settings list" controlPosition="end" />
    </RadioGroup>
  </div>,
  play: async ({ canvasElement }) => {
    const groups = [...canvasElement.querySelectorAll<HTMLElement>('.ads-radio-group')]
    const measure = (group: HTMLElement) => {
      const outer = group.getBoundingClientRect()
      const at = (selector: string) => group.querySelector(selector)?.getBoundingClientRect()
      return [outer.height, at('.ads-radio__control')!.left - outer.left, at('.ads-radio__title')!.left - outer.left,
        (at('.ads-link-button')?.left ?? outer.left) - outer.left].map(Math.round)
    }
    // Height, circle start, text start and link start, from Figma.
    await expect(measure(groups[0])).toEqual([20, 0, 28, 0])
    await expect(measure(groups[1])).toEqual([20, 280, 0, 0])
    await expect(measure(groups[4])).toEqual([66, 0, 28, 28])
    await expect(measure(groups[5])).toEqual([66, 280, 0, 0])
    await expect(groups[8].querySelector('.ads-badge')).toHaveClass('ads-badge--disabled')
  },
}

/** Drawn with tokens, so it follows color mode and brand. */
export const ThemeSurfaces: Story = {
  name: 'Follow the color mode and brand',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="radio-story-row">{(['light', 'dark'] as const).flatMap((mode) => (['blue', 'purple'] as const).map((brand) => (
    <div key={`${mode}-${brand}`} data-color-scope="" data-color-mode={mode} data-color-brand={brand} data-color-neutral="gray" className="radio-story-theme">
      <RadioGroup label={`${mode} / ${brand}`} description="A sentence that helps." required error="Choose one." defaultValue="b">
        <Radio value="a" label="Off" sublabel="(Sublabel)" />
        <Radio value="b" label="On" />
        <Radio value="c" label="Disabled" disabled />
      </RadioGroup>
      <RadioGroup aria-label={`Cards ${mode} ${brand}`} defaultValue="b">
        <RadioCard value="a" label="Label" sublabel="(Sublabel)" description="Insert the description here." leadingIcon={<Icon name="user-6-line" />} />
        <RadioCard value="b" label="Label" sublabel="(Sublabel)" description="Insert the description here." leadingIcon={<Icon name="user-6-line" />} />
      </RadioGroup>
      <RadioGroup aria-label={`Disabled cards ${mode} ${brand}`} defaultValue="a" disabled>
        <RadioCard value="a" label="Label" sublabel="(Sublabel)" description="Insert the description here." leadingIcon={<Icon name="user-6-line" />} />
      </RadioGroup>
    </div>)))}</div>,
}

const text = { label: 'Label', sublabel: '(Sublabel)', description: 'The same sentence.', disabled: false }

/** Radio and Checkbox sit in the same forms, so only the circle may be different. */
export const SameAsCheckbox: Story = {
  name: 'Look the same as Checkbox',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <RadioGroup aria-label="Compare" className="radio-story-card">
    <Radio value="a" {...text} />
    <Checkbox {...text} style={{ justifySelf: 'start' }} />
    <RadioCard value="b" {...text} leadingIcon={<Icon name="user-6-line" />} />
    <CheckboxCard {...text} leadingIcon={<Icon name="user-6-line" />} />
  </RadioGroup>,
  play: async ({ canvasElement }) => {
    const [radio, checkbox, radioCard, checkboxCard] = canvasElement.querySelectorAll<HTMLElement>('label')
    const look = (root: HTMLElement) => [root, ...root.querySelectorAll<HTMLElement>('span')]
      .filter((part) => !/__(circle|box)/.test(part.className))
      .map((part) => {
        const style = getComputedStyle(part)
        const { width, height } = part.getBoundingClientRect()
        return [Math.round(width), Math.round(height), style.color, style.backgroundColor, style.border, style.borderRadius, style.boxShadow, style.gap, style.padding, style.fontSize, style.fontWeight, style.lineHeight, style.letterSpacing].join(' | ')
      })
    await expect(look(radio)).toEqual(look(checkbox))
    await expect(look(radioCard)).toEqual(look(checkboxCard))
  },
}

export const Contract: Story = {
  name: 'Warn about mistakes',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  beforeEach: () => { spyOn(console, 'warn').mockImplementation(() => {}) },
  render: () => <Radio name="alone" value="a" label="With only a name" defaultChecked />,
  play: async ({ canvas }) => {
    // Without a group it is still a native radio.
    await expect(canvas.getByRole('radio', { name: 'With only a name' })).toBeChecked()
    const good = { value: 'a', label: 'A' }
    await expect(getRadioIssues(good)).toEqual([])
    await expect(getRadioIssues({})).toHaveLength(2)
    await expect(getRadioIssues({ ...good, checked: true, name: 'x' })[0]).toContain('name, checked is ignored')
    await expect(getRadioIssues({ ...good, controlPosition: 'left' })[0]).toContain('controlPosition="left"')
    await expect(getRadioIssues(good, false)[0]).toContain('Put two or more in a RadioGroup')
    await expect(getRadioIssues({ ...good, name: 'x', checked: true }, false)[0]).toContain('checked without onChange')
    await expect(getRadioCardIssues({ ...good, media: 1, leadingIcon: 1, actions: 1, controlPosition: 'end' })).toHaveLength(3)
    await expect(getRadioGroupIssues({ label: 'Plan' })).toEqual([])
    await expect(getRadioGroupIssues({ 'aria-label': 'Plan' })).toEqual([])
    await expect(getRadioGroupIssues({})[0]).toContain('needs the question as label')
    await expect(getRadioGroupIssues({ label: 'Plan', error: '', required: true, sublabel: '(Optional)', value: '', defaultValue: 'a', onChange: 1 })).toHaveLength(5)
  },
}
