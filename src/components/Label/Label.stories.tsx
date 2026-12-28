import { useState } from 'react'
import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import {
  Button, ButtonGroup, ButtonGroupItem, CompactButton, Icon, Label, LinkButton, TextInput,
} from '@joseebasanta/agentic-design-system'
import type { LabelProps } from '@joseebasanta/agentic-design-system'
import { labelDefaults } from './Label.defaults'
import { getLabelIssues } from './Label.contract'
import { argTableFromDefaults } from '../../storybook/argTable'
import { RoleField } from './examples'
import './Label.stories.css'

const defaultTables = argTableFromDefaults(labelDefaults)
const info = <CompactButton size="medium" icon={<Icon name="information-line" size={20} />} aria-label="More about this field" onClick={fn()} />
const help = <LinkButton size="small" appearance="neutral" href="#help">Help?</LinkButton>

const meta = {
  title: 'Components/Label',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'forms'],
  component: Label,
  parameters: { layout: 'padded' },
  args: { children: 'Role', htmlFor: 'playground-field', required: labelDefaults.required },
  argTypes: {
    children: { control: 'text' },
    sublabel: { control: 'text' },
    htmlFor: { control: 'text' },
    required: { control: 'boolean', table: defaultTables.required },
    info: { control: 'inline-radio', options: ['none', 'button'], mapping: { none: undefined, button: info } },
    actions: { control: 'inline-radio', options: ['none', 'link'], mapping: { none: undefined, link: help } },
  },
} satisfies Meta<LabelProps>
export default meta
type Story = StoryObj<LabelProps>
type Context = StoryContext<LabelProps>

/** Try every prop. The label names the field below it. */
export const Playground: Story = {
  tags: ['!manifest'],
  render: (args) => <div className="label-story-stack" style={{ gap: 4 }}><Label {...args} /><input id="playground-field" /></div>,
  play: async ({ canvas, userEvent }: Context) => {
    await userEvent.click(canvas.getByText('Role'))
    await expect(canvas.getByRole('textbox', { name: 'Role' })).toHaveFocus()
  },
}

const gallery = { layout: 'padded', controls: { disable: true } }

function RoleFieldDemo() {
  const [role, setRole] = useState('')
  const [error, setError] = useState<string>()
  return (
    <div className="label-story-stack">
      <RoleField value={role} error={error} onChange={(next) => { setRole(next); setError(undefined) }} />
      <div><Button size="small" onClick={() => setError(role ? undefined : 'Choose a role to send the invitation.')}>Send invitation</Button></div>
    </div>
  )
}

/**
 * A field this system does not have, here a native select. The label, the hint and the error look
 * and work as in TextInput. Full code: `examples/RoleField.tsx`.
 */
export const NameASelect: Story = {
  name: 'Name a native field',
  parameters: gallery,
  render: () => <RoleFieldDemo />,
  play: async ({ canvas, step, userEvent }: Context) => {
    const field = canvas.getByRole('combobox', { name: 'Role' })
    await expect(field).toBeRequired()
    await expect(field).toHaveAccessibleDescription('You can change it later.')
    await step('The info button is not part of the name', async () => {
      const button = canvas.getByRole('button', { name: 'About roles' })
      await userEvent.click(button)
      await expect(button).toHaveAttribute('aria-expanded', 'true')
      await expect(canvas.getByText(/Viewers can read/)).toBeVisible()
      await userEvent.click(button)
    })
    await step('The error replaces the hint', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Send invitation' }))
      await expect(field).toBeInvalid()
      await expect(field).toHaveAccessibleDescription('Choose a role to send the invitation.')
    })
  },
}

/**
 * Without `htmlFor`, the label names a group. Give it an `id` and point `aria-labelledby` of the
 * group to it.
 */
export const NameAGroup: Story = {
  name: 'Name a group of buttons',
  parameters: gallery,
  render: () => <div style={{ display: 'grid', justifyItems: 'start', gap: 8 }}>
    <Label id="view-label">Show tasks as</Label>
    <ButtonGroup aria-labelledby="view-label">
      <ButtonGroupItem aria-pressed onClick={() => {}}>List</ButtonGroupItem>
      <ButtonGroupItem aria-pressed={false} onClick={() => {}}>Board</ButtonGroupItem>
    </ButtonGroup>
  </div>,
  play: async ({ canvas }: Context) => {
    await expect(canvas.getByRole('group', { name: 'Show tasks as' })).toBeVisible()
    await expect(canvas.getByText('Show tasks as').closest('label')).toBeNull()
  },
}

/** A small link at the end of the line, for help that lives on another page. */
export const LinkAtTheEnd: Story = {
  name: 'Add a link to help',
  parameters: gallery,
  render: () => <div className="label-story-stack" style={{ gap: 4 }}>
    <Label htmlFor="notes" sublabel="(Optional)" actions={<LinkButton size="small" appearance="neutral" href="#formatting">Formatting help</LinkButton>}>Notes</Label>
    <textarea id="notes" rows={3} />
  </div>,
  play: async ({ canvas }: Context) => {
    await expect(canvas.getByRole('textbox', { name: 'Notes (Optional)' })).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'Formatting help' })).toBeVisible()
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

const kinds = (prefix: string) => <>
  <Label id={`${prefix}-1`}>Label</Label>
  <Label id={`${prefix}-2`} required>Label</Label>
  <Label id={`${prefix}-3`} sublabel="(Optional)">Label</Label>
  <Label id={`${prefix}-4`} required sublabel="(Work)" info={info}>Label</Label>
  <Label id={`${prefix}-5`} required sublabel="(Work)" info={info} actions={help}>Label</Label>
</>

export const Matrix: Story = {
  name: 'Figma Matrix · parts',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <>
    {(['light', 'dark'] as const).map((mode) => <div key={mode} className="label-story-surface" data-color-scope="" data-color-mode={mode}>
      <div className="label-story-stack">{kinds(mode)}</div>
    </div>)}
  </>,
  play: async ({ canvasElement }: Context) => {
    for (const label of canvasElement.querySelectorAll('.ads-label')) {
      const box = label.getBoundingClientRect()
      await expect(Math.round(box.height)).toBe(20)
      const link = label.querySelector('.ads-label__actions')
      if (link) await expect(Math.round(box.right - link.getBoundingClientRect().right)).toBe(0)
    }
  },
}

export const SameAsTextInput: Story = {
  name: 'Test · same look as the label of TextInput',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="label-story-stack">
    <TextInput label="Email" required sublabel="(Work)" />
    <Label id="same" required sublabel="(Work)">Email</Label>
  </div>,
  play: async ({ canvasElement }: Context) => {
    const parts = (root: string) => [...canvasElement.querySelectorAll(`${root} > span`)].map((node) => {
      const { color, fontSize, fontWeight, lineHeight, letterSpacing } = getComputedStyle(node)
      const { width, left } = node.getBoundingClientRect()
      return [node.textContent, color, fontSize, fontWeight, lineHeight, letterSpacing, width.toFixed(1), left.toFixed(1)]
    })
    await expect(parts('.ads-label__text')).toEqual(parts('.ads-text-input__label'))
  },
}

export const LongText: Story = {
  name: 'Test · long text and right to left',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="label-story-narrow">
    <Label id="long" required sublabel="(As in your passport)" info={info}>Name of the main contact</Label>
    <div dir="rtl"><Label id="rtl" actions={help}>الاسم</Label></div>
  </div>,
  play: async ({ canvasElement }: Context) => {
    const narrow = canvasElement.querySelector('.label-story-narrow')!
    const { right } = narrow.getBoundingClientRect()
    for (const node of narrow.querySelectorAll('span, button')) await expect(node.getBoundingClientRect().right).toBeLessThanOrEqual(right)
    const rtl = narrow.querySelector('[dir=rtl]')!
    await expect(Math.round(rtl.querySelector('.ads-label__actions')!.getBoundingClientRect().left)).toBe(Math.round(rtl.getBoundingClientRect().left))
  },
}

export const Contract: Story = {
  name: 'Test · warnings',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <Label htmlFor="x">Label</Label>,
  play: async () => {
    await expect(getLabelIssues({ children: 'Role', htmlFor: 'role', required: true })).toEqual([])
    await expect(getLabelIssues({ children: 'Role', id: 'role' })).toEqual([])
    await expect(getLabelIssues({ children: ' ', required: true, sublabel: '(Optional)', disabled: true })).toHaveLength(4)
  },
}
