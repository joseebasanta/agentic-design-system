import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { Checkbox, HintText, Icon, Label, TextInput } from '@joseebasanta/agentic-design-system'
import type { HintTextProps } from '@joseebasanta/agentic-design-system'
import { hintTextDefaults } from './HintText.defaults'
import { getHintTextIssues, hintTextAppearances } from './HintText.contract'
import { argTableFromDefaults } from '../../storybook/argTable'
import './HintText.stories.css'

const defaultTables = argTableFromDefaults(hintTextDefaults)
const hint = 'This is a hint text to help user.'

const meta = {
  title: 'Components/HintText',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'forms'],
  component: HintText,
  parameters: { layout: 'padded' },
  args: { children: 'You can change it later.', appearance: hintTextDefaults.appearance, disabled: hintTextDefaults.disabled },
  argTypes: {
    children: { control: 'text' },
    appearance: { control: 'inline-radio', options: hintTextAppearances, table: defaultTables.appearance },
    disabled: { control: 'boolean', table: defaultTables.disabled },
    leadingIcon: {
      control: 'inline-radio', options: ['default', 'lock', 'none'],
      mapping: { default: undefined, lock: <Icon name="lock-line" size={16} />, none: null },
    },
  },
} satisfies Meta<HintTextProps>
export default meta
type Story = StoryObj<HintTextProps>
type Context = StoryContext<HintTextProps>

/** Try every prop. The icon follows `appearance`. */
export const Playground: Story = {
  tags: ['!manifest'],
  play: async ({ canvas }: Context) => {
    await expect(canvas.getByText('You can change it later.')).toBeVisible()
  },
}

const gallery = { layout: 'padded', controls: { disable: true } }

/** Help before people answer. `aria-describedby` makes screen readers say it with the field. */
export const HelpUnderAField: Story = {
  name: 'Help people answer',
  parameters: gallery,
  render: () => <div className="hint-text-story-field">
    <Label htmlFor="reason">Reason</Label>
    <textarea id="reason" rows={3} aria-describedby="reason-hint" />
    <HintText id="reason-hint">Only your manager can read this.</HintText>
  </div>,
  play: async ({ canvas }: Context) => {
    await expect(canvas.getByRole('textbox', { name: 'Reason' })).toHaveAccessibleDescription('Only your manager can read this.')
  },
}

/** One error for a group of fields. Say what to do, not only that something is wrong. */
export const ErrorUnderAGroup: Story = {
  name: 'Say how to fix a group',
  parameters: gallery,
  render: () => <fieldset aria-describedby="days-error" style={{ display: 'grid', gap: 8, margin: 0, padding: 0, border: 0 }}>
    <legend className="ads-type-label-sm" style={{ marginBlockEnd: 8 }}>Working days</legend>
    <Checkbox label="Monday" /><Checkbox label="Tuesday" /><Checkbox label="Wednesday" />
    <HintText id="days-error" appearance="error">Choose at least one day.</HintText>
  </fieldset>,
  play: async ({ canvas }: Context) => {
    await expect(canvas.getByRole('group', { name: 'Working days' })).toHaveAccessibleDescription('Choose at least one day.')
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

export const Matrix: Story = {
  name: 'Figma Matrix · states',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <>
    {(['light', 'dark'] as const).map((mode) => <div key={mode} className="hint-text-story-surface" data-color-scope="" data-color-mode={mode}>
      <div className="hint-text-story-stack">
        <HintText>{hint}</HintText>
        <HintText appearance="error">{hint}</HintText>
        <HintText disabled>{hint}</HintText>
        <HintText leadingIcon={<Icon name="lock-line" />}>{hint}</HintText>
        <HintText leadingIcon={null}>{hint}</HintText>
        <HintText>A longer hint continues on the next line, and the icon stays next to the first one.</HintText>
      </div>
    </div>)}
  </>,
  play: async ({ canvasElement }: Context) => {
    const [normal, , , own, none, long] = canvasElement.querySelectorAll('.ads-hint-text')
    for (const node of [normal, own]) {
      const [box, icon, text] = [node, ...node.children].map((part) => part.getBoundingClientRect())
      await expect([box.height, icon.width, icon.height, text.left - icon.right].map(Math.round)).toEqual([16, 16, 16, 4])
    }
    await expect(none.children).toHaveLength(1)
    await expect(Math.round(long.getBoundingClientRect().height)).toBe(32)
    await expect(Math.round(long.children[0].getBoundingClientRect().top - long.getBoundingClientRect().top)).toBe(0)
  },
}

export const SameAsTextInput: Story = {
  name: 'Test · same look as the messages of TextInput',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <>
    {(['light', 'dark'] as const).map((mode) => <div key={mode} className="hint-text-story-surface" data-color-scope="" data-color-mode={mode}>
      <TextInput label="Hint" hint={hint} />
      <TextInput label="Error" error={hint} />
      <HintText>{hint}</HintText>
      <HintText appearance="error">{hint}</HintText>
    </div>)}
  </>,
  play: async ({ canvasElement }: Context) => {
    const look = (selector: string) => [...canvasElement.querySelectorAll(selector)].map((node) => {
      const { color, fontSize, lineHeight, gap } = getComputedStyle(node)
      const icon = node.querySelector('.ads-icon')!
      return [color, fontSize, lineHeight, gap, getComputedStyle(icon).color, getComputedStyle(icon).maskImage]
    })
    await expect(look('.ads-hint-text')).toHaveLength(4)
    await expect(look('.ads-hint-text')).toEqual(look('.ads-text-input__message'))
  },
}

export const Contract: Story = {
  name: 'Test · warnings',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <HintText appearance={'warning' as 'error'}>{hint}</HintText>,
  play: async ({ canvasElement }: Context) => {
    await expect(canvasElement.querySelector('.ads-hint-text')).toHaveClass('ads-hint-text--neutral')
    await expect(getHintTextIssues({ children: hint, appearance: 'error' })).toEqual([])
    await expect(getHintTextIssues({ children: ' ', appearance: 'warning', error: 'x' })).toHaveLength(3)
  },
}
