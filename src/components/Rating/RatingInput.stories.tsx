import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { RatingInput } from '@joseebasanta/agentic-design-system'
import type { RatingValue } from '@joseebasanta/agentic-design-system'
import { ratingInputDefaults } from './Rating.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { WriteReview } from './examples'
import './Rating.stories.css'

const defaultTables = argTableFromDefaults(ratingInputDefaults)

const meta = {
  title: 'Components/Rating/RatingInput',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-ratinginput',
  component: RatingInput,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'forms'],
  parameters: { layout: 'padded' },
  args: {
    label: 'Your rating',
    symbol: ratingInputDefaults.symbol,
    required: ratingInputDefaults.required,
    disabled: ratingInputDefaults.disabled,
    onValueChange: fn(),
  },
  argTypes: {
    symbol: { control: 'inline-radio', options: ['star', 'heart'], table: defaultTables.symbol },
    label: { control: 'text' },
    sublabel: { control: 'text' },
    description: { control: 'text' },
    error: { control: 'text' },
    value: { control: false },
    defaultValue: { control: false },
    optionLabels: { control: false },
    required: { control: 'boolean', table: defaultTables.required },
    disabled: { control: 'boolean', table: defaultTables.disabled },
  },
} satisfies Meta<typeof RatingInput>
export default meta
type Story = StoryObj<typeof meta>

const gallery = { controls: { disable: true } }

/** Move over the stars to see what a click chooses. Type an `error` to see where it shows. */
export const Playground: Story = { tags: ['!manifest'] }

const sent = fn()

/**
 * Leave it empty at the start, so the answer is really theirs, and only require the rating. Copy
 * `examples/WriteReview.tsx`: it is an example, not a package export.
 */
export const InAReview: Story = {
  name: 'Write a review',
  parameters: gallery,
  beforeEach: () => { sent.mockClear() },
  render: () => <WriteReview onSend={sent} />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Send review' }))
    const group = canvas.getByRole('radiogroup', { name: /Your rating/ })
    await expect(group).toHaveAccessibleDescription(/Choose from 1 to 5 stars/)
    await expect(group).toHaveAttribute('aria-invalid', 'true')
    await expect(canvas.getByRole('radio', { name: '1 out of 5' })).toHaveFocus()
    await userEvent.click(canvas.getByRole('radio', { name: '4 out of 5' }))
    await expect(canvas.queryByText('Choose from 1 to 5 stars.')).toBeNull()
    await userEvent.click(canvas.getByRole('button', { name: 'Send review' }))
    await expect(sent).toHaveBeenCalledWith({ rating: 4, title: '' })
  },
}

/** Hearts, for how much people like something or how they feel. The best end is always the last one. */
export const Hearts: Story = {
  args: { label: 'How do you feel today?', sublabel: '(Optional)', symbol: 'heart', defaultValue: 4, optionLabels: ['Very bad', 'Bad', 'Okay', 'Good', 'Very good'] },
}

// Tests. Hidden from the sidebar, docs page and agent manifest; they still run in every check.

/** "11000" when two are filled. */
const full = (root: ParentNode) => [...root.querySelectorAll('.ads-rating-shape')].map((shape) => {
  const style = getComputedStyle(shape)
  return style.getPropertyValue('--ads-rating-color') === style.getPropertyValue('--ads-rating-chosen') ? 1 : 0
}).join('')

export const Matrix: Story = {
  name: 'Figma Matrix · states and texts',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="rating-story-fields">
    <RatingInput label="Empty" />
    <RatingInput label="Four" defaultValue={4} />
    <RatingInput label="Hearts" symbol="heart" defaultValue={5} />
    <RatingInput label="Disabled" sublabel="(Optional)" disabled />
    <RatingInput label="Disabled with three" defaultValue={3} disabled />
    <RatingInput label="Hearts, two" symbol="heart" defaultValue={2} disabled />
    <RatingInput label="Required" required description="Only you can see it." error="Choose from 1 to 5 stars." />
    <RatingInput label="A long question that does not fit on one line of a narrow column" sublabel="(Optional)" defaultValue={1} />
    <div className="rating-story-narrow"><RatingInput aria-label="Narrow" defaultValue={2} /></div>
  </div>,
  play: async ({ canvas, canvasElement }) => {
    const fields = [...canvasElement.querySelectorAll<HTMLElement>('.ads-rating-field')]
    await expect([0, 1, 2, 7].map((index) => full(fields[index]))).toEqual(['00000', '11110', '11111', '10000'])
    const cells = fields[0].querySelectorAll('.ads-rating-option')
    const [first, second] = [cells[0].getBoundingClientRect(), cells[1].getBoundingClientRect()]
    await expect(first.height).toBe(56)
    await expect(Math.round(second.left - first.right)).toBe(8)
    await expect(cells[0].querySelector('.ads-icon')!.getBoundingClientRect().width).toBe(32)
    for (const field of fields) await expect(field.scrollWidth).toBeLessThanOrEqual(field.clientWidth)
    await expect(canvas.getByRole('radiogroup', { name: /Required/ })).toBeRequired()
    // Without a name, each question still keeps its own answer.
    await expect(new Set(fields.map((field) => field.querySelector('input')!.name)).size).toBe(fields.length)
    for (const input of fields[4].querySelectorAll('input')) await expect(input).toBeDisabled()
  },
}

const changes = fn()

function Controlled() {
  const [value, setValue] = useState<RatingValue | null>(null)
  return <div className="rating-story-stack">
    <RatingInput label="Controlled" value={value} onValueChange={(next) => { changes(next); if (next !== 5) setValue(next) }} />
    <button type="button" onClick={() => setValue(null)}>Clear</button>
    <form aria-label="Plain">
      <RatingInput label="In a form" name="stars" required defaultValue={2} />
      <button type="reset">Reset</button>
    </form>
  </div>
}

export const Values: Story = {
  name: 'Follow the value, the keyboard and the pointer',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  beforeEach: () => { changes.mockClear() },
  render: () => <Controlled />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const [controlled, plain] = canvasElement.querySelectorAll<HTMLElement>('.ads-rating-field')
    const radio = (field: HTMLElement, value: number) => field.querySelectorAll('input')[value - 1]
    await expect(full(controlled)).toBe('00000')
    await userEvent.click(radio(controlled, 3))
    await expect(changes).toHaveBeenLastCalledWith(3)
    await userEvent.unhover(radio(controlled, 3))
    await expect(full(controlled)).toBe('11100')
    // The product decides: a value it does not accept is not shown.
    await userEvent.click(radio(controlled, 5))
    await expect(changes).toHaveBeenLastCalledWith(5)
    await expect(radio(controlled, 3)).toBeChecked()
    await userEvent.click(canvas.getByRole('button', { name: 'Clear' }))
    await expect(full(controlled)).toBe('00000')

    const form = canvasElement.querySelector('form')!
    await expect(full(plain)).toBe('11000')
    await userEvent.click(radio(plain, 4))
    await userEvent.unhover(radio(plain, 4))
    await expect(full(plain)).toBe('11110')
    await expect(new FormData(form).get('stars')).toBe('4')
    // One stop for Tab. The arrow keys choose.
    radio(plain, 4).focus()
    await userEvent.keyboard('{ArrowRight}')
    await expect(new FormData(form).get('stars')).toBe('5')
    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }))
    await expect(full(plain)).toBe('11000')
    await expect(form.checkValidity()).toBe(true)
  },
}
