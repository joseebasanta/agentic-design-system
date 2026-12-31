import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { RangeSlider } from '@joseebasanta/agentic-design-system'
import { sliderValueDisplays } from './Slider.contract'
import { rangeSliderDefaults } from './Slider.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { drag } from './Slider.fixtures'
import { PriceFilter } from './examples'
import './Slider.stories.css'

const defaultTables = argTableFromDefaults(rangeSliderDefaults)

const meta = {
  title: 'Components/Slider/RangeSlider',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-rangeslider',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'forms'],
  component: RangeSlider,
  parameters: { layout: 'padded' },
  args: {
    label: 'Price',
    defaultValue: { start: 25, end: 75 },
    min: rangeSliderDefaults.min,
    max: rangeSliderDefaults.max,
    step: rangeSliderDefaults.step,
    valueDisplay: rangeSliderDefaults.valueDisplay,
    disabled: rangeSliderDefaults.disabled,
    onValueChange: fn(),
    onValueCommit: fn(),
  },
  argTypes: {
    min: { control: 'number', table: defaultTables.min },
    max: { control: 'number', table: defaultTables.max },
    step: { control: 'number', table: defaultTables.step },
    valueDisplay: { control: 'inline-radio', options: sliderValueDisplays, table: defaultTables.valueDisplay },
    disabled: { control: 'boolean', table: defaultTables.disabled },
    startLabel: { control: 'text', table: defaultTables.startLabel },
    endLabel: { control: 'text', table: defaultTables.endLabel },
    sublabel: { control: 'text' }, hint: { control: 'text' },
    value: { control: false }, defaultValue: { control: false }, marks: { control: false }, formatValue: { control: false }, ref: { control: false },
  },
} satisfies Meta<typeof RangeSlider>
export default meta
type Story = StoryObj<typeof meta>

const gallery = { layout: 'padded', controls: { disable: true } }

/** Try every prop. */
export const Playground: Story = {
  tags: ['!manifest'],
  render: (args) => <RangeSlider {...args} style={{ inlineSize: 'min(100%, 320px)' }} />,
}

const searched = fn()

/**
 * In a filter. The numbers move with the thumbs, and the search runs once, when people let go:
 * `onValueCommit`. Copy `examples/PriceFilter.tsx`: it is an example, not a package export.
 */
export const Filter: Story = {
  name: 'Filter by price',
  parameters: gallery,
  beforeEach: () => { searched.mockClear() },
  render: () => <PriceFilter onSearch={searched} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('group', { name: 'Nightly rate' })).toBeVisible()
    const lowest = canvas.getByRole('slider', { name: 'Lowest rate' })
    await expect(lowest).toHaveAttribute('aria-valuetext', '$150')
    drag(lowest, 170, 200)
    await expect(canvas.getByRole('status')).toHaveTextContent('5 places to stay')
    await expect(searched.mock.calls).toEqual([[{ start: 200, end: 350 }]])
  },
}

// Tests and Figma matrices, hidden as in Slider.stories.tsx.

/** Every pair of Figma, then the tooltips when they meet, and disabled. */
export const Matrix: Story = {
  name: 'Figma Matrix',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => (
    <div className="slider-story-matrix slider-story-still">
      {[[0, 0], [0, 25], [25, 50], [50, 75], [75, 100], [0, 50], [25, 75], [50, 100], [0, 75], [25, 100], [0, 100]].map(([start, end]) => (
        <RangeSlider key={`${start} ${end}`} label="Label" sublabel="(Optional)" defaultValue={{ start: start!, end: end! }} />
      ))}
      <RangeSlider label="Disabled" defaultValue={{ start: 25, end: 75 }} disabled />
      {[[0, 0], [48, 52], [97, 100], [50, 75]].map(([start, end]) => (
        <RangeSlider key={`tooltip ${start} ${end}`} label="Label" defaultValue={{ start: start!, end: end! }} valueDisplay="tooltip" formatValue={(value) => `$${value}`} />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    // Tooltips never cover each other, and stay inside.
    const layers = [...canvasElement.querySelectorAll('.ads-slider__tooltips')]
    await expect(layers.map((layer) => layer.children.length)).toEqual([1, 2, 2, 2])
    for (const layer of layers) {
      const [first, second] = Array.from(layer.children, (tip) => tip.getBoundingClientRect())
      if (!second) continue
      await expect(second.left - first!.right).toBeGreaterThanOrEqual(3.9)
      await expect(first!.left).toBeGreaterThanOrEqual(layer.getBoundingClientRect().left - 0.01)
      await expect(second.right).toBeLessThanOrEqual(layer.getBoundingClientRect().right + 0.01)
    }
  },
}

const changed = fn()
const committed = fn()

/** One thumb stops at the other, and each one takes the presses on its own side. */
export const TwoThumbs: Story = {
  name: 'Two thumbs on one track',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  beforeEach: () => { changed.mockClear(); committed.mockClear() },
  render: () => (
    <div className="slider-story-width">
      <RangeSlider label="Price" defaultValue={{ start: 20, end: 60 }} onValueChange={changed} onValueCommit={committed} />
      <div dir="rtl"><RangeSlider label="Right to left" startLabel="First" endLabel="Second" defaultValue={{ start: 20, end: 60 }} /></div>
    </div>
  ),
  play: async ({ canvas }) => {
    const lowest = canvas.getByRole('slider', { name: 'Minimum' })
    const highest = canvas.getByRole('slider', { name: 'Maximum' })
    const at = (input: HTMLElement, percent: number) => {
      const { left, width, top, height } = input.getBoundingClientRect()
      return document.elementFromPoint(left + (width * percent) / 100, top + height / 2)
    }
    await expect(at(lowest, 5)).toBe(lowest)
    await expect(at(lowest, 38)).toBe(lowest)
    await expect(at(lowest, 42)).toBe(highest)
    const second = canvas.getByRole('slider', { name: 'Second' })
    await expect(at(second, 42)).toBe(second)
    await expect(at(second, 95)).toBe(canvas.getByRole('slider', { name: 'First' }))

    drag(lowest, 50, 80, 90)
    await expect(changed.mock.calls).toEqual([[{ start: 50, end: 60 }], [{ start: 60, end: 60 }]])
    await expect(committed.mock.calls).toEqual([[{ start: 60, end: 60 }]])
    await expect(lowest).toHaveValue('60')
    // Together at an end, only the one that can still move takes the press.
    drag(highest, 100)
    drag(lowest, 100)
    await expect(at(lowest, 99)).toBe(lowest)
    drag(lowest, 0)
    drag(highest, 0)
    await expect(at(lowest, 1)).toBe(highest)
    await expect(canvas.getByText('0 – 0')).toBeVisible()
  },
}
