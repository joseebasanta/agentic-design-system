import type { ComponentType } from 'react'
import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, screen, waitFor } from 'storybook/test'
import { Radio, RadioCard, RadioGroup } from '@joseebasanta/agentic-design-system'
import { radioGroupDefaults } from './Radio.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { CancelSurvey } from './examples'
import './Radio.stories.css'

const defaultTables = argTableFromDefaults(radioGroupDefaults)

const meta = {
  title: 'Components/Radio/RadioGroup',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-radiogroup',
  component: RadioGroup,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'forms'],
  parameters: { layout: 'padded' },
  args: {
    label: 'Who can see this page?',
    description: 'You can change it later.',
    defaultValue: 'team',
    required: radioGroupDefaults.required,
    disabled: radioGroupDefaults.disabled,
    onValueChange: fn(),
    children: [
      <Radio key="me" value="me" label="Only me" />,
      <Radio key="team" value="team" label="My team" />,
      <Radio key="everyone" value="everyone" label="Everyone with the link" />,
    ],
  },
  argTypes: {
    children: { control: false },
    sublabel: { control: 'text' },
    error: { control: 'text' },
    value: { control: false },
    defaultValue: { control: false },
    required: { control: 'boolean', table: defaultTables.required },
    disabled: { control: 'boolean', table: defaultTables.disabled },
  },
} satisfies Meta<typeof RadioGroup>
export default meta
type Story = StoryObj<typeof meta>

const gallery = { controls: { disable: true } }

/** Two or more options with one question. Type an `error` to see where it shows. */
export const Playground: Story = { tags: ['!manifest'] }

const sent = fn()

/**
 * When a title already asks the question, pass the same words as `aria-label` and leave out
 * `label`. "Something else" opens a field right after it. Copy `examples/CancelSurvey.tsx`: it is an
 * example, not a package export.
 */
export const InAModal: Story = {
  name: 'Under a title that asks',
  parameters: gallery,
  beforeEach: () => { sent.mockClear() },
  render: () => <CancelSurvey onSend={sent} />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Cancel subscription' }))
    await waitFor(() => expect(screen.getByRole('radiogroup', { name: 'Why are you canceling?' })).toBeVisible())
    await expect(screen.queryByRole('textbox')).toBeNull()
    await userEvent.click(screen.getByRole('radio', { name: 'Something else' }))
    await userEvent.type(screen.getByRole('textbox', { name: /Tell us more/ }), 'We moved')
    await userEvent.click(screen.getByRole('button', { name: 'Continue' }))
    await expect(sent).toHaveBeenCalledWith('other', 'We moved')
  },
}

// Tests. Hidden from the sidebar, docs page and agent manifest; they still run in every check.

/** Every text around the options, and the space between them. */
export const Groups: Story = {
  name: 'Matrix · texts, error and spacing',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="radio-story-groups">
    <RadioGroup label="Event type"><Radio value="a" label="In person" /><Radio value="b" label="Online" /></RadioGroup>
    <RadioGroup label="Event type" sublabel="(Optional)" description="You can change it later."><Radio value="a" label="In person" /><Radio value="b" label="Online" /></RadioGroup>
    <RadioGroup label="Event type" required error="Choose where people meet."><Radio value="a" label="In person" /><Radio value="b" label="Online" /></RadioGroup>
    <RadioGroup label="With descriptions" defaultValue="a"><Radio value="a" label="In person" description="Up to 40 people." /><Radio value="b" label="Online" description="No limit." /></RadioGroup>
    <RadioGroup label="Circles at the end" defaultValue="a"><Radio value="a" label="In person" controlPosition="end" /><Radio value="b" label="Online" controlPosition="end" /></RadioGroup>
    <RadioGroup label="All disabled" defaultValue="a" disabled><Radio value="a" label="In person" /><Radio value="b" label="Online" /></RadioGroup>
    <RadioGroup label="Cards" defaultValue="a"><RadioCard value="a" label="In person" description="Up to 40 people." /><RadioCard value="b" label="Online" description="No limit." /></RadioGroup>
    <RadioGroup label="A long question that does not fit on one line of a narrow column" sublabel="(Optional)" error="A long error that needs more than one line to say what to do."><Radio value="a" label="Averyveryveryverylongwordwithoutanyspacesinit" /><Radio value="b" label="Online" /></RadioGroup>
  </div>,
  play: async ({ canvas, canvasElement }) => {
    const groups = [...canvasElement.querySelectorAll<HTMLElement>('.ads-radio-group')]
    const gap = (group: HTMLElement) => {
      const [first, second] = group.querySelectorAll('.ads-radio')
      return Math.round(second.getBoundingClientRect().top - first.getBoundingClientRect().bottom)
    }
    await expect([groups[0], groups[3], groups[6]].map(gap)).toEqual([12, 16, 12])
    for (const group of groups) await expect(group.scrollWidth).toBeLessThanOrEqual(group.clientWidth)
    await expect(canvas.getByRole('radiogroup', { name: 'Event type (Optional)' })).toHaveAccessibleDescription('You can change it later.')
    // Without a name, each group still keeps its own answer.
    const names = groups.map((group) => group.querySelector('input')!.name)
    await expect(new Set(names).size).toBe(groups.length)
    for (const input of groups[5].querySelectorAll('input')) await expect(input).toBeDisabled()
  },
}

const changes = fn()

function Controlled() {
  const [value, setValue] = useState('')
  return <>
    <RadioGroup label="Controlled" value={value} onValueChange={(next) => { changes(next); if (next !== 'c') setValue(next) }}>
      <Radio value="a" label="A" /><Radio value="b" label="B" /><Radio value="c" label="Refused" /><Radio value="d" label="Disabled" disabled />
    </RadioGroup>
    <button type="button" onClick={() => setValue('')}>Clear</button>
  </>
}

export const Values: Story = {
  name: 'Follow the value',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  beforeEach: () => { changes.mockClear() },
  render: () => <Controlled />,
  play: async ({ canvas, userEvent }) => {
    const radio = (name: string) => canvas.getByRole('radio', { name })
    for (const input of canvas.getAllByRole('radio')) await expect(input).not.toBeChecked()
    await userEvent.click(radio('A'))
    await expect(radio('A')).toBeChecked()
    // The product decides: a value it does not accept is not shown.
    await userEvent.click(radio('Refused'))
    await expect(changes).toHaveBeenLastCalledWith('c')
    await expect(radio('Refused')).not.toBeChecked()
    await expect(radio('A')).toBeChecked()
    radio('B').focus()
    await userEvent.click(radio('B'))
    await expect(radio('B')).toBeChecked()
    await userEvent.click(canvas.getByRole('button', { name: 'Clear' }))
    for (const input of canvas.getAllByRole('radio')) await expect(input).not.toBeChecked()
    await expect(changes).toHaveBeenCalledTimes(3)
  },
}

export const NativeValidation: Story = {
  name: 'Let the browser check it',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => {
    const Untyped = RadioGroup as unknown as ComponentType<Record<string, unknown>>
    return <form>
      <Untyped label="Required" name="answer" required onChange={() => {}}><Radio value="a" label="A" /><Radio value="b" label="B" /></Untyped>
    </form>
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const form = canvasElement.querySelector('form')!
    await expect(form.checkValidity()).toBe(false)
    await userEvent.click(canvas.getByText('B'))
    await expect(form.checkValidity()).toBe(true)
    await expect(new FormData(form).get('answer')).toBe('b')
  },
}
