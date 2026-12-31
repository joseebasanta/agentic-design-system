import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, waitFor } from 'storybook/test'
import { RangeSlider, Slider } from '@joseebasanta/agentic-design-system'
import { getRangeSliderIssues, getSliderIssues, sliderValueDisplays } from './Slider.contract'
import { sliderDefaults } from './Slider.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { drag } from './Slider.fixtures'
import { StoragePlan, WeeklyAmount } from './examples'
import './Slider.stories.css'

const defaultTables = argTableFromDefaults(sliderDefaults)

const meta = {
  title: 'Components/Slider/Slider',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-slider',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'forms'],
  component: Slider,
  parameters: { layout: 'padded' },
  args: {
    label: 'Volume',
    sublabel: '(%)',
    defaultValue: 50,
    min: sliderDefaults.min,
    max: sliderDefaults.max,
    step: sliderDefaults.step,
    valueDisplay: sliderDefaults.valueDisplay,
    disabled: sliderDefaults.disabled,
    onValueChange: fn(),
    onValueCommit: fn(),
  },
  argTypes: {
    min: { control: 'number', table: defaultTables.min },
    max: { control: 'number', table: defaultTables.max },
    step: { control: 'number', table: defaultTables.step },
    valueDisplay: { control: 'inline-radio', options: sliderValueDisplays, table: defaultTables.valueDisplay },
    disabled: { control: 'boolean', table: defaultTables.disabled },
    hint: { control: 'text' },
    value: { control: false }, defaultValue: { control: false }, marks: { control: false }, formatValue: { control: false }, ref: { control: false },
  },
} satisfies Meta<typeof Slider>
export default meta
type Story = StoryObj<typeof meta>

const gallery = { layout: 'padded', controls: { disable: true } }

/** Try every prop. It goes from 0 to 100 and shows its number next to the label. */
export const Playground: Story = {
  tags: ['!manifest'],
  render: (args) => <Slider {...args} style={{ inlineSize: 'min(100%, 320px)' }} />,
}

const chosen = fn()

/**
 * Use `marks` for a few fixed choices in order, up to about seven. People can also press a text. When
 * the choices do not grow by the same amount, let the slider count them. Copy
 * `examples/StoragePlan.tsx`: it is an example, not a package export.
 */
export const FixedStops: Story = {
  name: 'Choose a plan',
  parameters: gallery,
  beforeEach: () => { chosen.mockClear() },
  render: () => <StoragePlan onChoose={chosen} />,
  play: async ({ canvas }) => {
    const slider = canvas.getByRole('slider', { name: 'Storage' })
    await expect(slider).toHaveAttribute('aria-valuetext', '5 TB, $40 a month')
    // The texts are under the slider too, so a press on one goes there.
    const text = canvas.getByText('10 TB').getBoundingClientRect()
    await expect(document.elementFromPoint(text.left + text.width / 2, text.bottom - 2)).toBe(slider)
    drag(slider, 2, 3)
    await expect(canvas.getByText('25 TB for $150 a month')).toBeVisible()
    await expect(chosen.mock.calls).toEqual([['25 TB']])
  },
}

const saved = fn()

/**
 * Write the number yourself with `valueDisplay="none"` when it is the most important thing. Show what
 * it means, such as the cost, while people move. Copy `examples/WeeklyAmount.tsx`: it is an example,
 * not a package export.
 */
export const BigNumber: Story = {
  name: 'Choose an amount',
  parameters: gallery,
  beforeEach: () => { saved.mockClear() },
  render: () => <WeeklyAmount onSave={saved} />,
  play: async ({ canvas, userEvent }) => {
    const slider = canvas.getByRole('slider', { name: 'Weekly promotions' })
    await expect(slider).toHaveAccessibleDescription(/480 promotions cost \$120\.00 a week/)
    drag(slider, 600)
    await expect(canvas.getByText('600 promotions cost $150.00 a week.')).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Save amount' }))
    await expect(saved).toHaveBeenCalledWith(600)
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

/** Each percentage of Figma, then the tooltip, marks, a hint, focus and disabled. Focus is forced for review. */
export const Matrix: Story = {
  name: 'Figma Matrix',
  tags: ['test-only', '!manifest'],
  parameters: { ...gallery, pseudo: { focusVisible: '.slider-story-focus .ads-slider__input' } },
  render: () => (
    <div className="slider-story-matrix slider-story-still">
      {[0, 25, 50, 75, 100].map((value) => [
        <Slider key={value} label="Label" sublabel="(Optional)" defaultValue={value} />,
        <Slider key={`${value} tooltip`} label="Label" sublabel="(Optional)" defaultValue={value} valueDisplay="tooltip" formatValue={(number) => `$${number}`} />,
      ])}
      <Slider label="Focus" defaultValue={50} className="slider-story-focus" />
      <Slider label="Disabled" defaultValue={50} disabled hint="Your plan has no more room." />
      <Slider label="Marks" defaultValue={2} min={0} max={4} marks={['0 TB', '1 TB', '5 TB', '10 TB', '100 TB'].map((label, value) => ({ label, value }))} />
      <Slider aria-label="Only the track" defaultValue={50} valueDisplay="none" />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const slider = canvas.getAllByRole('slider', { name: 'Label (Optional)' })[4]!.closest<HTMLElement>('.ads-slider')!
    await expect(slider.getBoundingClientRect().height).toBe(36)
    const box = (name: string) => slider.querySelector(name)!.getBoundingClientRect()
    const track = box('.ads-slider__track')
    await expect([box('.ads-slider__thumb').left - track.left, box('.ads-slider__thumb').width, box('.ads-slider__fill').width, box('.ads-slider__fill').height])
      .toEqual([152, 16, 160, 6])
    // The thumb never leaves the track, and the area to press is 24 px high.
    for (const root of canvasElement.querySelectorAll('.ads-slider')) {
      const { left, right } = root.getBoundingClientRect()
      for (const part of root.querySelectorAll('.ads-slider__thumb, .ads-slider__tooltip')) {
        await expect(part.getBoundingClientRect().left).toBeGreaterThanOrEqual(left - 0.01)
        await expect(part.getBoundingClientRect().right).toBeLessThanOrEqual(right + 0.01)
      }
      await expect(root.querySelector('input')!.getBoundingClientRect().height).toBeGreaterThanOrEqual(24)
    }
  },
}

/** Dark, another brand, and both. */
export const Themes: Story = {
  tags: ['test-only', '!manifest'],
  parameters: { ...gallery, pseudo: { focusVisible: '.slider-story-focus .ads-slider__input--end' } },
  render: () => (
    <div className="slider-story-themes slider-story-still">
      {[['dark', 'blue', 'gray'], ['light', 'purple', 'slate'], ['dark', 'orange', 'sand']].map(([mode, brand, neutral]) => (
        <div key={brand} className="slider-story-theme" data-color-scope="" data-color-mode={mode} data-color-brand={brand} data-color-neutral={neutral}>
          <Slider label="Label" sublabel="(Optional)" defaultValue={40} hint="A hint." />
          <RangeSlider label="Label" defaultValue={{ start: 30, end: 80 }} valueDisplay="tooltip" className="slider-story-focus" />
          <Slider label="Label" min={0} max={2} defaultValue={1} marks={[{ value: 0, label: 'Low' }, { value: 1, label: 'Medium' }, { value: 2, label: 'High' }]} />
          <Slider label="Label" defaultValue={40} disabled />
        </div>
      ))}
    </div>
  ),
}

/** Long texts wrap, and the number stays whole. */
export const Narrow: Story = {
  name: 'Long texts in a small space',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => (
    <div className="slider-story-narrow">
      <Slider label="Maximum temperature of the machine room" sublabel="(degrees)" defaultValue={50} formatValue={(value) => `${value} degrees`} />
      <RangeSlider label="Range" defaultValue={{ start: 40, end: 60 }} valueDisplay="tooltip" formatValue={(value) => `$${value},000`} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const root of canvasElement.querySelectorAll('.ads-slider')) await expect(root.scrollWidth).toBeLessThanOrEqual(120)
  },
}

const changed = fn()
const committed = fn()

/** A plain form reads the number, and gives the first one back after a reset. */
export const Form: Story = {
  name: 'In a plain form',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  beforeEach: () => { changed.mockClear(); committed.mockClear() },
  render: () => (
    <form className="slider-story-width">
      <Slider label="Price" name="price" min={0.1} max={1} step={0.1} defaultValue={0.3} hint="For one unit." onValueChange={changed} onValueCommit={committed} />
      <Slider label="Off" name="off" disabled />
      <RangeSlider label="Age" startName="minAge" endName="maxAge" defaultValue={{ start: 18, end: 65 }} />
    </form>
  ),
  play: async ({ canvas, canvasElement }) => {
    const form = canvasElement.querySelector('form')!
    const answers = () => Object.fromEntries(new FormData(form))
    const price = canvas.getByRole('slider', { name: 'Price' })
    await expect(price).toHaveAccessibleDescription('For one unit.')
    await expect(answers()).toEqual({ price: '0.3', minAge: '18', maxAge: '65' })
    drag(price, 0.4, 0.5)
    await expect(changed.mock.calls).toEqual([[0.4], [0.5]])
    await expect(committed.mock.calls).toEqual([[0.5]])
    // Letting go without a move is not a change.
    drag(price)
    await expect(committed).toHaveBeenCalledTimes(1)
    drag(canvas.getByRole('slider', { name: 'Maximum' }), 30)
    await expect(answers()).toEqual({ price: '0.5', minAge: '18', maxAge: '30' })
    form.reset()
    await waitFor(() => expect(answers()).toEqual({ price: '0.3', minAge: '18', maxAge: '65' }))
    await expect(canvas.getByText('18 – 65')).toBeVisible()
  },
}

/** The contract warns about usage that TypeScript cannot catch. Nothing throws. */
export const UsageProblems: Story = {
  name: 'Usage problems',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <Slider label="Too high" value={500} onValueChange={fn()} className="slider-story-width" />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('slider')).toHaveValue('100')
    await expect(getSliderIssues({ label: 'Volume', value: 5, onValueChange: fn() })).toEqual([])
    await expect(getSliderIssues({ 'aria-labelledby': 'title' })).toEqual([])
    await expect(getSliderIssues({})[0]).toContain('needs a name')
    await expect(getSliderIssues({ label: 'A', min: 5, max: 5 })[0]).toContain('min must be below max')
    await expect(getSliderIssues({ label: 'A', step: 0 })[0]).toContain('step above 0')
    await expect(getSliderIssues({ label: 'A', max: 100, step: 30 })[0]).toContain('cannot reach max={100}')
    await expect(getSliderIssues({ label: 'A', min: 0, max: 1, step: 0.1 })).toEqual([])
    await expect(getSliderIssues({ label: 'A', marks: [{ value: 0, label: 'Low' }, { value: 101, label: 'High' }] })[0]).toContain('marks: High')
    await expect(getSliderIssues({ label: 'A', valueDisplay: 'top' })[0]).toContain('valueDisplay must be')
    await expect(getSliderIssues({ label: 'A', value: 1, defaultValue: 1, onValueChange: fn() })[0]).toContain('value and defaultValue')
    await expect(getSliderIssues({ label: 'A', value: 1 })[0]).toContain('no onValueChange')
    await expect(getSliderIssues({ label: 'A', defaultValue: 101 })[0]).toContain('from 0 to 100')
    await expect(getSliderIssues({ label: 'A', onChange: fn() } as never)[0]).toContain('ignores onChange')
    await expect(getRangeSliderIssues({ label: 'A', defaultValue: { start: 1, end: 1 } })).toEqual([])
    await expect(getRangeSliderIssues({ label: 'A', defaultValue: { start: 5, end: 1 } })[0]).toContain('lower one first')
    await expect(getRangeSliderIssues({ label: 'A', defaultValue: 5 })[0]).toContain('{ start, end }')
  },
}
