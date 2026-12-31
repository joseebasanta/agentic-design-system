import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, spyOn, waitFor } from 'storybook/test'
import { Avatar, Badge, Icon, Select, SelectGroup, SelectOption, TextInput } from '@joseebasanta/agentic-design-system'
import type { SelectProps } from '@joseebasanta/agentic-design-system'
import {
  getCompactSelectIssues, getInlineSelectIssues, getOptionListIssues, getSelectIssues, getSelectOptionIssues, selectSizes,
} from './Select.contract'
import { selectDefaults } from './Select.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { Opened } from './Select.fixtures'
import { AssignTask, SchedulePayment } from './examples'
import './Select.stories.css'

const defaultTables = argTableFromDefaults(selectDefaults)

const options = <>
  <SelectOption value="rent" leadingIcon={<Icon name="home-4-line" />}>Rent</SelectOption>
  <SelectOption value="utilities" leadingIcon={<Icon name="flashlight-line" />}>Utilities</SelectOption>
  <SelectOption value="taxes" leadingIcon={<Icon name="file-list-2-line" />}>Taxes</SelectOption>
  <SelectOption value="phone" leadingIcon={<Icon name="smartphone-line" />}>Phone bill</SelectOption>
</>

const meta = {
  title: 'Components/Select/Select',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-select',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'forms'],
  component: Select,
  parameters: { layout: 'centered' },
  args: {
    label: 'Payment type',
    placeholder: 'Select a type',
    hint: 'It helps you find the payment later.',
    size: selectDefaults.size,
    required: selectDefaults.required,
    disabled: selectDefaults.disabled,
    onValueChange: fn(),
    children: options,
  },
  argTypes: {
    size: { control: 'inline-radio', options: selectSizes, table: defaultTables.size },
    placeholder: { control: 'text', table: defaultTables.placeholder },
    required: { control: 'boolean', table: defaultTables.required },
    disabled: { control: 'boolean', table: defaultTables.disabled },
    sublabel: { control: 'text' },
    error: { control: 'text' },
    value: { control: false },
    defaultValue: { control: false },
    children: { control: false },
    leadingIcon: { control: false },
    info: { control: false },
    ref: { control: false },
  },
} satisfies Meta<typeof Select>
export default meta
type Story = StoryObj<typeof meta>

const gallery = { layout: 'padded', controls: { disable: true } }
const listOf = (canvasElement: HTMLElement) => canvasElement.querySelector('[role="listbox"]')
const activeRow = (field: HTMLElement) => document.getElementById(field.getAttribute('aria-activedescendant') ?? '')

/** Try every prop. The label is required. */
export const Playground: Story = {
  tags: ['!manifest'],
  render: (args) => <Select {...args} style={{ inlineSize: 300 }} />,
}

const scheduled = fn()

/**
 * In a plain form, give each select a `name`. With `required`, the form is not sent without an answer
 * and the message shows under the field. Titles group options of different kinds. Copy
 * `examples/SchedulePayment.tsx`: it is an example, not a package export.
 */
export const InAForm: Story = {
  name: 'In a form',
  parameters: gallery,
  beforeEach: () => { scheduled.mockClear() },
  render: () => <SchedulePayment onSchedule={scheduled} />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const type = canvas.getByRole('combobox', { name: 'Payment type' })
    await expect(type).toHaveAccessibleDescription('It helps you find the payment later.')
    await expect(type).toHaveTextContent('Select a type')
    await userEvent.click(canvas.getByRole('button', { name: 'Schedule payment' }))
    await expect(scheduled).not.toHaveBeenCalled()
    await expect(type).toHaveFocus()
    await expect(type).toHaveAttribute('aria-invalid', 'true')
    await expect(type).not.toHaveAccessibleDescription('It helps you find the payment later.')

    await userEvent.click(type)
    await waitFor(() => expect(canvas.getByRole('group', { name: 'Home' })).toBeVisible())
    await userEvent.click(canvas.getByRole('option', { name: 'Taxes' }))
    await expect(listOf(canvasElement)).toBeNull()
    await expect(type).toHaveTextContent('Taxes')
    await expect(type).toHaveFocus()
    await expect(type).not.toHaveAttribute('aria-invalid')
    await expect(canvas.getByRole('combobox', { name: 'Repeat' })).toHaveTextContent('Every month')
    await userEvent.click(canvas.getByRole('button', { name: 'Schedule payment' }))
    await expect(scheduled).toHaveBeenCalledWith({ type: 'taxes', repeat: 'monthly' })

    // A reset gives the first answers back, also to the form.
    const form = canvasElement.querySelector('form')!
    form.reset()
    await waitFor(() => expect(type).toHaveTextContent('Select a type'))
    await waitFor(() => expect(Object.fromEntries(new FormData(form))).toEqual({ type: '', repeat: 'monthly' }))
  },
}

const assigned = fn()

/**
 * Show who or what each option is with a picture, and tell similar ones apart with a `sublabel`. The
 * answer is saved at once, and "Nobody" takes it back. Copy `examples/AssignTask.tsx`: it is an
 * example, not a package export.
 */
export const ChooseAPerson: Story = {
  name: 'Choose a person',
  parameters: gallery,
  beforeEach: () => { assigned.mockClear() },
  render: () => <AssignTask onAssign={assigned} />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const field = canvas.getByRole('combobox', { name: 'Assignee' })
    await expect(field).toHaveTextContent('Nobody')
    // A click on the label moves to the field, and does not open it.
    await userEvent.click(canvas.getByText('Assignee'))
    await expect(field).toHaveFocus()
    await expect(field).toHaveAttribute('aria-expanded', 'false')

    await userEvent.keyboard('{ArrowDown}')
    await expect(field).toHaveAttribute('aria-expanded', 'true')
    await expect(field).toHaveAttribute('aria-controls', listOf(canvasElement)!.id)
    await expect(activeRow(field)).toHaveTextContent('Nobody')
    await expect(activeRow(field)).toHaveAttribute('aria-selected', 'true')
    await userEvent.keyboard('j')
    await expect(activeRow(field)).toHaveTextContent('James Brown')
    await userEvent.keyboard('{Enter}')
    await expect(assigned).toHaveBeenCalledWith('james')
    await expect(field).toHaveTextContent('James Brown')
    await expect(field).toHaveFocus()
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

const logo = <svg viewBox="0 0 32 24" width="32" height="24"><rect width="32" height="24" rx="4" fill="#252525" /><circle cx="12" cy="12" r="6" fill="#eb001b" /><circle cx="20" cy="12" r="6" fill="#f79e1b" /></svg>
const states = ['default', 'filled', 'hover', 'focus', 'disabled', 'error'] as const

function State({ state, size, picture }: { state: (typeof states)[number]; size: SelectProps['size']; picture: 'icon' | 'person' | 'card' | 'badge' }) {
  const pictures = {
    icon: { leadingIcon: <Icon name="flashlight-line" /> },
    person: { media: <Avatar size={20} name="James Brown" /> },
    card: { media: logo },
    badge: { badge: <Badge>New</Badge> },
  }
  return (
    <Select className={`select-story-${state}`} label="Change label" sublabel="(Optional)" size={size}
      hint="This is a hint text to help user." error={state === 'error' ? 'Select an option.' : undefined} disabled={state === 'disabled'}
      leadingIcon={<Icon name={picture === 'person' ? 'user-6-line' : 'flashlight-line'} />}
      defaultValue={state === 'default' ? undefined : 'one'}>
      <SelectOption value="one" {...pictures[picture]}>James Brown</SelectOption>
    </Select>
  )
}

const pseudo = { hover: '.select-story-hover .ads-select__field', focus: '.select-story-focus .ads-select__field' }

/** Every state with an icon, a person, a card logo and a badge. Hover and focus are forced for review. */
export const StateMatrix: Story = {
  name: 'Figma Matrix · states',
  tags: ['test-only', '!manifest'],
  parameters: { ...gallery, pseudo },
  render: () => (
    <div className="select-story-matrix select-story-still">
      {states.flatMap((state) => (['icon', 'person', 'card', 'badge'] as const).map((picture) => <State key={state + picture} state={state} size="medium" picture={picture} />))}
    </div>
  ),
}

/** The three heights, next to a TextInput. */
export const SizeMatrix: Story = {
  name: 'Figma Matrix · sizes',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => (
    <div className="select-story-matrix select-story-still">
      {selectSizes.flatMap((size) => [
        ...(['icon', 'person', 'card'] as const).map((picture) => <State key={size + picture} state="filled" size={size} picture={picture} />),
        <TextInput key={size} label="Change label" sublabel="(Optional)" hint="This is a hint text to help user." size={size} defaultValue="James Brown" leadingIcon={<Icon name="flashlight-line" size={20} />} />,
      ])}
    </div>
  ),
  play: async ({ canvas }) => {
    const heights = [40, 36, 32]
    canvas.getAllByRole('combobox').forEach((field, index) => {
      void expect(field.getBoundingClientRect().height).toBe(heights[Math.floor(index / 3)])
    })
    // Same lines and corners as TextInput.
    const input = canvas.getAllByRole('textbox')[0]!.parentElement!
    const field = getComputedStyle(canvas.getAllByRole('combobox')[0]!)
    for (const property of ['height', 'borderRadius', 'borderColor', 'boxShadow', 'paddingInlineStart', 'paddingInlineEnd', 'gap', 'backgroundColor'] as const) {
      await expect(field[property]).toBe(getComputedStyle(input)[property])
    }
  },
}

function PeopleSelect(props: Partial<SelectProps>) {
  return (
    <Select label="Assignee" defaultValue="james" {...props}>
      {['Sophia Williams', 'Arthur Taylor', 'James Brown', 'Emma Wright', 'Matthew Johnson', 'Laura Perez'].map((name) => {
        const id = name.split(' ')[0]!.toLowerCase()
        return <SelectOption key={id} value={id} sublabel={`@${id}`} disabled={id === 'emma'} media={<Avatar size={20} name={name} />}>{name}</SelectOption>
      })}
    </Select>
  )
}

/** The open list, as in the Figma prototype: 10 px below, as wide as the field, rows of 36 px. */
export const OpenList: Story = {
  name: 'Figma Matrix · open list',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="select-story-theme select-story-still"><Opened><PeopleSelect /></Opened></div>,
  play: async ({ canvas, canvasElement }) => {
    const field = canvas.getByRole('combobox').getBoundingClientRect()
    const panel = canvasElement.querySelector('.ads-select__panel')!
    await waitFor(() => expect(getComputedStyle(panel).opacity).toBe('1'))
    const box = panel.getBoundingClientRect()
    await expect(box.top - field.bottom).toBe(10)
    await expect([box.left, box.width, box.height]).toEqual([field.left, field.width, 252])
    const rows = canvas.getAllByRole('option')
    await expect(rows[1]!.getBoundingClientRect().top - rows[0]!.getBoundingClientRect().top).toBe(40)
    await expect(rows[0]!.getBoundingClientRect().height).toBe(36)
  },
}

/** Light, dark and another brand. Only one list can be open, so the others show the field. */
export const Themes: Story = {
  tags: ['test-only', '!manifest'],
  parameters: { ...gallery, pseudo },
  render: () => (
    <div className="select-story-themes select-story-still">
      {[['dark', 'blue', 'gray'], ['light', 'purple', 'slate'], ['dark', 'orange', 'sand']].map(([mode, brand, neutral], index) => (
        <div key={index} className="select-story-theme" data-color-scope="" data-color-mode={mode} data-color-brand={brand} data-color-neutral={neutral}>
          {index === 0
            ? <Opened><PeopleSelect required /></Opened>
            : <>{(['default', 'filled', 'disabled', 'error'] as const).map((state) => <State key={state} state={state} size="small" picture={index === 1 ? 'icon' : 'person'} />)}</>}
        </div>
      ))}
    </div>
  ),
}

const changed = fn()

/** Every key of the ARIA pattern for a select. */
export const Keyboard: Story = {
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  beforeEach: () => { changed.mockClear() },
  render: () => (
    <div className="select-story-field">
      <Select label="City" defaultValue="oslo" onValueChange={changed}>
        <SelectOption value="berlin">Berlin</SelectOption>
        <SelectOption value="new-delhi">New Delhi</SelectOption>
        <SelectOption value="new-york">New York</SelectOption>
        <SelectOption value="oslo">Oslo</SelectOption>
        <SelectOption value="paris" disabled>Paris</SelectOption>
        <SelectOption value="rome">Rome</SelectOption>
      </Select>
      <button type="button">Next</button>
    </div>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const field = canvas.getByRole('combobox')
    const isOpen = (open: boolean) => expect(field).toHaveAttribute('aria-expanded', String(open))
    const at = (text: string) => expect(activeRow(field)).toHaveTextContent(text)
    await userEvent.tab()
    await expect(field).toHaveFocus()

    for (const key of ['{ArrowDown}', '{ArrowUp}', '{Enter}', ' ']) {
      await userEvent.keyboard(key)
      await isOpen(true)
      await at('Oslo')
      await userEvent.keyboard('{Escape}')
      await isOpen(false)
    }
    await userEvent.keyboard('{Home}')
    await at('Berlin')
    await userEvent.keyboard('{ArrowUp}')
    await at('Berlin')
    await userEvent.keyboard('{End}')
    await at('Rome')
    await userEvent.keyboard('{ArrowDown}')
    await at('Rome')
    await expect(activeRow(field)).toHaveClass('ads-select-option--by-key')
    // A name with two words. The space does not choose.
    await userEvent.keyboard('new y')
    await at('New York')
    await isOpen(true)
    // An option that is not available can be read, not chosen.
    await userEvent.keyboard('{ArrowDown}{ArrowDown}')
    await at('Paris')
    await userEvent.keyboard('{Enter}')
    await isOpen(true)
    await userEvent.click(activeRow(field)!)
    await isOpen(true)
    await expect(changed).not.toHaveBeenCalled()
    // Tab chooses and goes on.
    await userEvent.keyboard('{ArrowDown}')
    await userEvent.tab()
    await isOpen(false)
    await expect(changed).toHaveBeenLastCalledWith('rome')
    await expect(canvas.getByRole('button', { name: 'Next' })).toHaveFocus()

    await userEvent.tab({ shift: true })
    await userEvent.keyboard('b')
    await isOpen(true)
    await at('Berlin')
    await userEvent.keyboard('{Alt>}{ArrowUp}{/Alt}')
    await isOpen(false)
    await expect(changed).toHaveBeenLastCalledWith('berlin')
    // The same answer again is no change.
    await userEvent.keyboard('{Enter}')
    await new Promise((resolve) => setTimeout(resolve, 0))
    await userEvent.keyboard('{Enter}')
    await isOpen(false)
    await expect(changed).toHaveBeenCalledTimes(2)
    // A press somewhere else closes it.
    await userEvent.click(field)
    await expect(listOf(canvasElement)).not.toBeNull()
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }))
    await expect(listOf(canvasElement)).toBeNull()
  },
}

/** A long list scrolls, opens at the chosen option, and goes above the field when there is no room below. */
export const LongList: Story = {
  name: 'Long list and long texts',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => (
    <div className="select-story-narrow">
      <Select label="Time zone" defaultValue="40">
        {Array.from({ length: 60 }, (_, index) => <SelectOption key={index} value={String(index)}>{`Time zone ${index} with a very long name for this field`}</SelectOption>)}
      </Select>
    </div>
  ),
  play: async ({ canvas, canvasElement, userEvent }) => {
    const field = canvas.getByRole('combobox')
    await expect(field.getBoundingClientRect().height).toBe(40)
    await userEvent.click(field)
    const panel = canvasElement.querySelector('.ads-select__panel')!
    const box = () => panel.getBoundingClientRect()
    await expect(box().height).toBeLessThanOrEqual(346)
    await expect(box().width).toBe(300)
    const row = canvas.getByRole('option', { selected: true }).getBoundingClientRect()
    await expect(row.top).toBeGreaterThanOrEqual(box().top)
    await expect(row.bottom).toBeLessThanOrEqual(box().bottom)
    await userEvent.keyboard('{Escape}')
    const wrapper = field.closest<HTMLElement>('.select-story-narrow')!
    wrapper.style.cssText = 'position: fixed; bottom: 0; right: 0'
    await userEvent.click(field)
    await expect(field.getBoundingClientRect().top - box().bottom).toBe(10)
    await expect(box().right).toBeLessThanOrEqual(document.documentElement.clientWidth - 8)
    wrapper.style.cssText = ''
    await userEvent.keyboard('{Escape}')
  },
}

/** The answer can come from your state, and what the browser fills in reaches it too. */
export const Controlled: Story = {
  name: 'Value from your state, and autofill',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: function Render() {
    const [country, setCountry] = useState('')
    return (
      <Select label="Country" name="country" autoComplete="country" value={country} className="select-story-field"
        onValueChange={(next) => setCountry(next === 'xx' ? '' : next)}>
        <SelectGroup><SelectOption value="fr">France</SelectOption></SelectGroup>
        <SelectGroup><SelectOption value="de">Germany</SelectOption><SelectOption value="xx">Not possible</SelectOption></SelectGroup>
      </Select>
    )
  },
  play: async ({ canvas, canvasElement, userEvent }) => {
    const field = canvas.getByRole('combobox')
    const native = canvasElement.querySelector('select')!
    await expect(native).toHaveAttribute('autocomplete', 'country')
    // The way a browser fills in a form.
    await userEvent.selectOptions(native, 'de')
    await expect(field).toHaveTextContent('Germany')
    await userEvent.click(field)
    await expect(canvas.getByRole('option', { name: 'Germany' })).toHaveAttribute('aria-selected', 'true')
    await userEvent.click(canvas.getByRole('option', { name: 'Not possible' }))
    await expect(field).toHaveTextContent('Select an option')
    await expect(native).toHaveValue('')
  },
}

/** The contract warns about usage that TypeScript cannot catch. Nothing throws. */
export const UsageProblems: Story = {
  name: 'Usage problems',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="select-story-field"><Select label="Plan" value="gone" onValueChange={fn()}><SelectOption value="free">Free</SelectOption></Select></div>,
  play: async ({ canvas, userEvent }) => {
    const warn = spyOn(console, 'warn').mockImplementation(() => {})
    await userEvent.click(canvas.getByRole('combobox'))
    await expect(warn).toHaveBeenCalledWith(expect.stringContaining('no option with it'))
    warn.mockRestore()

    await expect(getSelectIssues({ label: 'Plan', value: 'a', onValueChange: fn() })).toEqual([])
    await expect(getSelectIssues({})[0]).toContain('visible label')
    await expect(getSelectIssues({ label: 'Plan', placeholder: 'Plan' })[0]).toContain('repeats the label')
    await expect(getSelectIssues({ label: 'Plan', error: '' })[0]).toContain('error must be')
    await expect(getSelectIssues({ label: 'Plan', required: true, sublabel: '(Optional)' })[0]).toContain('optional')
    await expect(getSelectIssues({ label: 'Plan', value: 'a' })[0]).toContain('cannot change')
    await expect(getSelectIssues({ label: 'Plan', value: 'a', defaultValue: 'b', onValueChange: fn() })[0]).toContain('defaultValue')
    await expect(getSelectIssues({ label: 'Plan', onChange: fn() })[0]).toContain('onValueChange')
    await expect(getSelectIssues({ label: 'Plan', options: [] })[0]).toContain('SelectOption')
    await expect(getSelectIssues({ label: 'Plan', size: 'large' })[0]).toContain('renders as medium')
    await expect(getCompactSelectIssues({ label: 'Rows' })).toEqual([])
    await expect(getCompactSelectIssues({ error: 'No', required: true, size: 'small' }, true)).toHaveLength(4)
    await expect(getInlineSelectIssues({ label: 'Currency' })).toEqual([])
    await expect(getInlineSelectIssues({ size: 'small', error: 'No' })).toHaveLength(3)
    await expect(getSelectOptionIssues({ value: '', children: 'Nobody' })).toEqual([])
    await expect(getSelectOptionIssues({ children: '', leadingIcon: 1, media: 1, onClick: fn() }, false)).toHaveLength(5)
    await expect(getOptionListIssues([], '')[0]).toContain('no options')
    await expect(getOptionListIssues(['a', 'a'], 'a')[0]).toContain('two options')
  },
}
