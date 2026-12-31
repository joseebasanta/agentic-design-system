import type { Decorator, Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect, fn, waitFor } from 'storybook/test'
import { Button, TextArea } from '@joseebasanta/agentic-design-system'
import type { TextAreaProps } from '@joseebasanta/agentic-design-system'
import { textAreaDefaults } from './TextArea.defaults'
import { getTextAreaIssues } from './TextArea.contract'
import { argTableFromDefaults } from '../../storybook/argTable'
import { ComposeMessage, FeedbackSurvey } from './examples'
import './TextArea.stories.css'

const defaultTables = argTableFromDefaults(textAreaDefaults)

/** As wide as a form. The matrices set their own width. */
const formWidth: Decorator = (Story, { parameters }) => (parameters.wide ? <Story /> : <div className="text-area-story-stack"><Story /></div>)

const meta = {
  title: 'Components/TextArea/TextArea',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-textarea',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'forms'],
  component: TextArea,
  parameters: { layout: 'padded' },
  args: {
    label: 'Biography',
    sublabel: '(Optional)',
    placeholder: 'I design tools for nurses, and I love old maps.',
    hint: 'People see it on your profile.',
    characterLimit: 200,
    ...textAreaDefaults,
    onChange: fn(),
  },
  argTypes: {
    label: { control: 'text' },
    sublabel: { control: 'text' },
    placeholder: { control: 'text' },
    hint: { control: 'text' },
    error: { control: 'text' },
    characterLimit: { control: 'number' },
    rows: { control: 'number' },
    resizable: { control: 'boolean', table: defaultTables.resizable },
    required: { control: 'boolean', table: defaultTables.required },
    disabled: { control: 'boolean', table: defaultTables.disabled },
    characterCountLabel: { control: false },
    ref: { control: false },
  },
  decorators: [formWidth],
} satisfies Meta<TextAreaProps>
export default meta
type Story = StoryObj<TextAreaProps>

const gallery = { controls: { disable: true } }

/** Try every prop. The label is required. Without `rows`, the field is 112 px high. */
export const Playground: Story = { tags: ['!manifest'] }

const onSend = fn()

/**
 * Set `characterLimit` when a text may only be so long. People can still paste more and then make it
 * shorter. Check the length when they send it, and say how much to remove.
 * Copy `examples/ComposeMessage.tsx`: it is an example, not a package export.
 */
export const LimitTheLength: Story = {
  name: 'Limit the length',
  parameters: gallery,
  render: () => <ComposeMessage recipient="Sophia" onSend={onSend} />,
  play: async ({ canvas, userEvent }: StoryContext<TextAreaProps>) => {
    onSend.mockClear()
    const message = canvas.getByRole('textbox', { name: 'Message' })
    const send = canvas.getByRole('button', { name: 'Send message' })
    await expect(message).toBeRequired()
    await expect(message).toHaveAccessibleDescription('200 characters left')
    await userEvent.click(send)
    await expect(message).toHaveFocus()
    await expect(message).toHaveAccessibleDescription('Write a message first. 200 characters left')

    await userEvent.paste('a'.repeat(205))
    await expect(message).toHaveValue('a'.repeat(205))
    await expect(canvas.getByText('205/200')).toBeVisible()
    await expect(message).toHaveAttribute('aria-invalid', 'true')
    await userEvent.click(send)
    await expect(message).toHaveAccessibleDescription('Remove 5 characters to send it. 5 characters too many')
    await expect(onSend).not.toHaveBeenCalled()

    await userEvent.clear(message)
    await userEvent.type(message, 'See you at 10.')
    await expect(message).not.toHaveAttribute('aria-invalid')
    await userEvent.click(send)
    await expect(onSend).toHaveBeenCalledWith({ subject: '', body: 'See you at 10.' })
  },
}

const onSurvey = fn()

/**
 * Ask for more words after a simple question. Say "(Optional)" when people can skip it, and use the
 * hint to say who reads it. Copy `examples/FeedbackSurvey.tsx`: it is an example, not a package export.
 */
export const AskWhy: Story = {
  name: 'Ask why',
  parameters: gallery,
  render: () => <FeedbackSurvey onSubmit={onSurvey} />,
  play: async ({ canvas, userEvent }: StoryContext<TextAreaProps>) => {
    onSurvey.mockClear()
    const why = canvas.getByRole('textbox', { name: 'What can we do for you? (Optional)' })
    await expect(why).toHaveAccessibleDescription('Only the people team reads this.')
    await expect(why).not.toBeRequired()
    await userEvent.click(canvas.getByRole('radio', { name: /4/ }))
    await userEvent.type(why, 'More quiet rooms.{Enter}And plants.')
    await userEvent.click(canvas.getByRole('button', { name: 'Submit' }))
    await expect(onSurvey).toHaveBeenCalledWith({ rating: 4, comment: 'More quiet rooms.\nAnd plants.' })
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

const hint = 'This is a hint text to help user.'

/** The six states of Figma. Hover and focus are forced for review. */
export const StateMatrix: Story = {
  name: 'Figma Matrix · states',
  tags: ['test-only', '!manifest'],
  parameters: {
    ...gallery,
    wide: true,
    pseudo: { hover: '.text-area-story-hover .ads-text-area__field', focusWithin: '.text-area-story-focus .ads-text-area__field' },
  },
  render: () => <div className="text-area-story-matrix">
    <TextArea label="Default" placeholder="Placeholder text..." hint={hint} characterLimit={200} />
    <TextArea label="Hover" placeholder="Placeholder text..." hint={hint} characterLimit={200} className="text-area-story-hover" />
    <TextArea label="Focus" defaultValue="Placeholder text..." hint={hint} characterLimit={200} className="text-area-story-focus" />
    <TextArea label="Filled" defaultValue="Placeholder text..." hint={hint} characterLimit={200} />
    <TextArea label="Disabled" placeholder="Placeholder text..." hint={hint} characterLimit={200} disabled />
    <TextArea label="Error" defaultValue="Placeholder text..." error="This is a hint text to help user." characterLimit={200} />
    <TextArea label="Too long" defaultValue="Placeholder text..." hint={hint} characterLimit={10} />
    <TextArea label="Only text" defaultValue="Placeholder text..." resizable={false} />
  </div>,
  play: async ({ canvas, canvasElement }: StoryContext<TextAreaProps>) => {
    const fields = [...canvasElement.querySelectorAll<HTMLElement>('.ads-text-area__field')]
    await expect(fields.map((field) => field.getBoundingClientRect().height)).toEqual(Array(8).fill(112))
    // The counter is 10 px from the bottom, as in Figma, and the handle 10 px from the end.
    const [first] = fields
    const box = first.getBoundingClientRect()
    await expect(box.bottom - first.querySelector('.ads-character-counter')!.getBoundingClientRect().bottom).toBeCloseTo(10, 0)
    await expect(box.right - first.querySelector('svg')!.getBoundingClientRect().right).toBeCloseTo(10, 0)
    await expect(canvas.getByRole('textbox', { name: 'Error' })).toHaveAttribute('aria-invalid', 'true')
    await expect(canvas.getByRole('textbox', { name: 'Too long' })).toHaveAccessibleDescription(`${hint} 9 characters too many`)
    await expect(canvas.getByRole('textbox', { name: 'Disabled' })).toBeDisabled()
  },
}

/** `rows` sets the first height. The corner changes the height of the whole field, and the text fills it. */
export const RowsAndResize: Story = {
  name: 'Rows and resize',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <>
    <TextArea label="Two rows" rows={2} characterLimit={80} defaultValue="One line of text." />
    <TextArea label="Six rows" rows={6} />
    <TextArea label="Fixed" rows={3} resizable={false} />
  </>,
  play: async ({ canvas, canvasElement }: StoryContext<TextAreaProps>) => {
    const heights = () => [...canvasElement.querySelectorAll('.ads-text-area__field')].map((field) => field.getBoundingClientRect().height)
    // 10 px, the lines of 20 px, 8 px, the counter of 12 px and 10 px.
    await expect(heights()).toEqual([80, 160, 80])
    const boxes = [...canvasElement.querySelectorAll<HTMLElement>('.ads-text-area__box')]
    await expect(boxes.map((box) => getComputedStyle(box).resize)).toEqual(['vertical', 'vertical', 'none'])
    // What the browser does when people drag the corner.
    const text = canvas.getByRole('textbox', { name: 'Two rows' })
    const before = text.clientHeight
    boxes[0].style.height = `${boxes[0].offsetHeight + 60}px`
    await expect(text.clientHeight).toBe(before + 60)
    boxes[0].style.height = '0'
    await expect(heights()[0]).toBe(60)
    boxes[0].style.height = ''
  },
}

/** A click next to the counter starts writing, `defaultValue` counts, and a form reset gives the first text back. */
export const CountAndReset: Story = {
  name: 'Count and reset',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <form style={{ display: 'grid', gap: 16 }} onSubmit={(event) => event.preventDefault()}>
    <TextArea label="Notes" name="notes" defaultValue="Hello" characterLimit={20} aria-describedby="more" />
    <span id="more">Extra help.</span>
    <TextArea label="Notas" defaultValue="Hola" characterLimit={20} characterCountLabel={(count, limit) => `Quedan ${limit - count} caracteres`} />
    <Button type="reset" size="small">Reset</Button>
  </form>,
  play: async ({ canvas, canvasElement, userEvent }: StoryContext<TextAreaProps>) => {
    const notes = canvas.getByRole('textbox', { name: 'Notes' })
    await expect(notes).toHaveAccessibleDescription('Extra help. 15 characters left')
    await expect(canvas.getByRole('textbox', { name: 'Notas' })).toHaveAccessibleDescription('Quedan 16 caracteres')
    await userEvent.click(canvas.getByText('5/20'))
    await expect(notes).toHaveFocus()

    // Far from the limit it stays quiet. Near it, it speaks once people stop typing.
    const status = canvasElement.querySelector('[role="status"]')!
    await userEvent.type(notes, ' and hello again')
    await expect(canvas.getByText('21/20')).toBeVisible()
    await expect(status).toBeEmptyDOMElement()
    await waitFor(() => expect(status).toHaveTextContent('1 character too many'), { timeout: 3000 })

    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }))
    await waitFor(() => expect(canvas.getByText('5/20')).toBeVisible())
    await expect(notes).toHaveValue('Hello')
    await waitFor(() => expect(status).toBeEmptyDOMElement(), { timeout: 3000 })
  },
}

/** A long label and hint wrap, and the counter stays at the end of the field, also from right to left. */
export const Narrow: Story = {
  name: 'Narrow and right to left',
  tags: ['test-only', '!manifest'],
  parameters: { ...gallery, wide: true },
  render: () => <div style={{ display: 'flex', gap: 24 }}>
    <div className="text-area-story-narrow">
      <TextArea label="Reason for recommendation" sublabel="(Optional)" characterLimit={2000}
        hint="We may not be able to fulfill every integration request." defaultValue="Averyveryverylongwordwithoutanyspaces in it, and then a few short ones." />
    </div>
    <div className="text-area-story-narrow" dir="rtl" lang="ar">
      <TextArea label="الرسالة" characterLimit={200} hint="سيقرأها فريق الدعم فقط." defaultValue="مرحبا" characterCountLabel={(count, limit) => `${count} من ${limit}`} />
    </div>
  </div>,
  play: async ({ canvasElement }: StoryContext<TextAreaProps>) => {
    for (const box of canvasElement.querySelectorAll('.text-area-story-narrow')) await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
    const field = canvasElement.querySelector('[dir="rtl"] .ads-text-area__field')!.getBoundingClientRect()
    const handle = canvasElement.querySelector('[dir="rtl"] svg')!.getBoundingClientRect()
    await expect(handle.left - field.left).toBeCloseTo(10, 0)
  },
}

/** The counter and the error use darker reds and grays than Figma, so small text reaches 4.5:1. */
export const ThemeSurfaces: Story = {
  name: 'Use readable colors in every theme',
  tags: ['test-only', '!manifest'],
  parameters: { ...gallery, wide: true },
  render: () => <div style={{ display: 'flex', gap: 24 }}>
    {(['light', 'dark'] as const).map((mode) => <div key={mode} className="text-area-story-theme" data-color-scope data-color-mode={mode}>
      <TextArea label="Message" sublabel="(Optional)" placeholder="What is it about?" hint="Only your manager can read this." characterLimit={200} />
      <TextArea label="Too long" defaultValue="A text that is a bit too long." characterLimit={20} error="Remove 10 characters." />
      <TextArea label="Disabled" defaultValue="Managed by your team." characterLimit={200} disabled />
    </div>)}
  </div>,
}

/** Mistakes TypeScript cannot see are reported in development. */
export const Contract: Story = {
  name: 'Warn about mistakes',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <TextArea label="Message" />,
  play: async () => {
    await expect(getTextAreaIssues({ label: 'Message', characterLimit: 200, required: true })).toEqual([])
    await expect(getTextAreaIssues({ label: '', error: ' ' })).toHaveLength(2)
    await expect(getTextAreaIssues({ label: 'Message', placeholder: 'Message', sublabel: '(Optional)', required: true })).toHaveLength(2)
    await expect(getTextAreaIssues({ label: 'Message', characterLimit: 0 })).toHaveLength(1)
    await expect(getTextAreaIssues({ label: 'Message', characterLimit: 200, maxLength: 200 })[0]).toContain('Use only characterLimit')
  },
}
