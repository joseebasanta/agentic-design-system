import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { RatingBar } from '@joseebasanta/agentic-design-system'
import { ratingBarDefaults } from './Rating.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { MoodCheckIn, PerformanceReview } from './examples'
import './Rating.stories.css'

const defaultTables = argTableFromDefaults(ratingBarDefaults)

const meta = {
  title: 'Components/Rating/RatingBar',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-ratingbar',
  component: RatingBar,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'forms'],
  parameters: { layout: 'padded' },
  args: {
    label: 'How was your week?',
    description: 'From very bad to very good.',
    symbol: ratingBarDefaults.symbol,
    comment: { label: 'Tell us why' },
    required: ratingBarDefaults.required,
    disabled: ratingBarDefaults.disabled,
    onValueChange: fn(),
    style: { maxInlineSize: 320 },
  },
  argTypes: {
    symbol: { control: 'inline-radio', options: ['emoji', 'number', 'star', 'heart'], table: defaultTables.symbol },
    label: { control: 'text' },
    sublabel: { control: 'text' },
    description: { control: 'text' },
    error: { control: 'text' },
    comment: { control: 'object' },
    value: { control: false },
    defaultValue: { control: false },
    optionLabels: { control: false },
    required: { control: 'boolean', table: defaultTables.required },
    disabled: { control: 'boolean', table: defaultTables.disabled },
  },
} satisfies Meta<typeof RatingBar>
export default meta
type Story = StoryObj<typeof meta>

const gallery = { controls: { disable: true } }

/** Five options in one bar. Leave `comment` out to see only the bar. */
export const Playground: Story = { tags: ['!manifest'] }

const answered = fn()

/**
 * Emojis with a comment, for how people feel. The words matter more than the face, so let them
 * write. Copy `examples/MoodCheckIn.tsx`: it is an example, not a package export.
 */
export const Mood: Story = {
  name: 'Mood check-in',
  parameters: gallery,
  beforeEach: () => { answered.mockClear() },
  render: () => <MoodCheckIn onNext={answered} />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('radiogroup', { name: 'How would you rate your mood today?' })).toHaveAccessibleDescription('Share your mood to help us understand.')
    await expect(canvas.getByRole('button', { name: 'Skip' })).toBeEnabled()
    await userEvent.click(canvas.getByRole('radio', { name: 'Good' }))
    await userEvent.type(canvas.getByRole('textbox', { name: 'Tell us why' }), 'Sun')
    await userEvent.click(canvas.getByRole('button', { name: 'Next question' }))
    await expect(answered).toHaveBeenCalledWith({ mood: 4, reason: 'Sun' })
  },
}

const reviewed = fn()

/**
 * Numbers, for several questions with the same scale. Always say which end is good. Copy
 * `examples/PerformanceReview.tsx`: it is an example, not a package export.
 */
export const Scale: Story = {
  name: 'Performance review',
  parameters: gallery,
  beforeEach: () => { reviewed.mockClear() },
  render: () => <PerformanceReview onSend={reviewed} />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const form = canvasElement.querySelector('form')!
    await expect(form.checkValidity()).toBe(false)
    const [quality, communication, teamwork] = canvas.getAllByRole('radiogroup').map((group) => group.querySelectorAll('input'))
    await userEvent.click(quality[4])
    await userEvent.click(communication[2])
    await userEvent.click(teamwork[3])
    await userEvent.click(canvas.getByRole('button', { name: 'Send review' }))
    await expect(reviewed).toHaveBeenCalledWith({ quality: 5, communication: 3, teamwork: 4 })
  },
}

// Tests. Hidden from the sidebar, docs page and agent manifest; they still run in every check.

const symbols = ['emoji', 'number', 'star', 'heart'] as const

export const Matrix: Story = {
  name: 'Figma Matrix · symbols, answers and comment',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="rating-story-matrix">
    {symbols.map((symbol) => <RatingBar key={symbol} symbol={symbol} aria-label={`${symbol} empty`} aria-describedby="help" />)}
    {symbols.map((symbol) => <RatingBar key={symbol} symbol={symbol} aria-label={`${symbol} four`} aria-describedby="help" defaultValue={4} />)}
    {symbols.map((symbol) => <RatingBar key={symbol} symbol={symbol} aria-label={`${symbol} comment`} aria-describedby="help" defaultValue={4} comment={{ label: 'Tell us why', placeholder: 'Tell us why!' }} />)}
    <RatingBar label="Disabled" symbol="number" description="5 is good." defaultValue={4} disabled />
    <RatingBar label="Required" required error="Choose one, or skip the question." comment={{ label: 'Why', defaultValue: 'A long comment that needs more than one line to say what happened.' }} />
    <span id="help" hidden>1 is bad and 5 is good.</span>
  </div>,
  play: async ({ canvas, canvasElement }) => {
    const frames = [...canvasElement.querySelectorAll<HTMLElement>('.ads-rating-field__frame')]
    await expect([frames[0], frames[4], frames[8]].map((frame) => Math.round(frame.getBoundingClientRect().height))).toEqual([36, 36, 132])
    const cells = [...frames[0].querySelectorAll('.ads-rating-option')].map((cell) => Math.round(cell.getBoundingClientRect().width))
    for (const width of cells) await expect(Math.abs(width - 64)).toBeLessThanOrEqual(1)
    // Emojis and numbers mark one answer; stars and hearts fill up to it.
    const marked = (frame: HTMLElement) => [...frame.querySelectorAll('.ads-rating-option')].map((option) => (getComputedStyle(option).backgroundColor === 'rgba(0, 0, 0, 0)' ? 0 : 1)).join('')
    await expect(marked(frames[4])).toBe('00010')
    await expect(marked(frames[5])).toBe('00010')
    const filled = (frame: HTMLElement) => [...frame.querySelectorAll('.ads-rating-shape__fill')].map((shape) => getComputedStyle(shape).opacity).join('')
    await expect([frames[2], frames[6], frames[7]].map(filled)).toEqual(['00000', '11110', '11110'])
    await expect(canvas.getAllByRole('textbox', { name: 'Tell us why' })).toHaveLength(4)
  },
}
