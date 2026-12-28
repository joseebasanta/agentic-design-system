import { useState } from 'react'
import type { ComponentType } from 'react'
import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect, fireEvent, fn, screen, waitFor, within } from 'storybook/test'
import {
  addDays, addMonths, Button, DatePicker, DateRangePicker, DateRangePreset, formatDate, formatDateRange, toDateValue,
} from '@joseebasanta/agentic-design-system'
import type { DatePickerProps, DateRange } from '@joseebasanta/agentic-design-system'
import { datePickerDefaults } from './DatePicker.defaults'
import { getDatePickerIssues, getDateRangePickerIssues, getDateRangePresetIssues } from './DatePicker.contract'
import { argTableFromDefaults } from '../../storybook/argTable'
import { DueDate, ReportPeriod, TimeOffForm } from './examples'
import './DatePicker.stories.css'

const defaultTables = argTableFromDefaults(datePickerDefaults)
/** Every story has the same today, so pictures and tests do not change overnight. */
const today = '2024-01-19'

const meta = {
  title: 'Components/DatePicker/DatePicker',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-datepicker',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'forms'],
  component: DatePicker,
  parameters: { layout: 'padded' },
  args: {
    value: '2024-01-11',
    onValueChange: fn(),
    inline: true,
    'aria-label': datePickerDefaults['aria-label'],
    min: '',
    max: '',
    markedDates: { '2024-01-16': '2 events' },
    today,
    weekStart: datePickerDefaults.weekStart,
    locale: datePickerDefaults.locale,
  },
  argTypes: {
    value: { control: 'text' },
    onValueChange: { control: false },
    'aria-label': { control: 'text', table: defaultTables['aria-label'] },
    inline: { control: false, table: defaultTables.inline },
    open: { control: false },
    onOpenChange: { control: false },
    anchor: { control: false },
    instant: { control: false, table: defaultTables.instant },
    min: { control: 'text' },
    max: { control: 'text' },
    isDateDisabled: { control: false },
    markedDates: { control: 'object' },
    weekStart: { control: 'inline-radio', options: ['monday', 'sunday', 'saturday'], table: defaultTables.weekStart },
    locale: { control: 'select', options: ['en-US', 'en-GB', 'es-MX', 'de-DE', 'ja-JP', 'ar-EG'], table: defaultTables.locale },
    today: { control: 'text' },
    previousLabel: { control: 'text', table: defaultTables.previousLabel },
    nextLabel: { control: 'text', table: defaultTables.nextLabel },
    cancelLabel: { control: false, table: defaultTables.cancelLabel },
    applyLabel: { control: false, table: defaultTables.applyLabel },
    ref: { control: false },
  },
} satisfies Meta<typeof DatePicker>
export default meta
type Story = StoryObj<typeof meta>
type Context = StoryContext<DatePickerProps>

const gallery = { layout: 'padded', controls: { disable: true } }
/** A dialog covers the window, so its preview gets a frame of its own. */
const framed = (height: number) => ({ ...gallery, docs: { story: { inline: false, height: `${height}px` } } })

const dayButton = (name: string) => screen.getByRole('button', { name: new RegExp(`${name}(,|$)`) })
const focusedDate = () => (document.activeElement as HTMLElement).dataset.date
/** The dialog fades in, so wait until it can be seen. */
const opened = () => waitFor(() => expect(screen.getByRole('dialog')).toBeVisible())
const inDialog = () => within(screen.getByRole('dialog'))
const range = () => inDialog().getByText(/^Range/)

function PlaygroundDemo(args: DatePickerProps) {
  const [value, setValue] = useState(args.value)
  return <DatePicker {...args} min={args.min || undefined} max={args.max || undefined} value={value}
    onValueChange={(next) => { setValue(next); args.onValueChange(next) }} />
}

/** The calendar shown in the page, to try the keyboard: arrows, Home, End, Page Up and Page Down. */
export const Playground: Story = {
  tags: ['!manifest'],
  render: (args: DatePickerProps) => <PlaygroundDemo key={args.value} {...args} />,
}

function DueDateDemo() {
  const [date, setDate] = useState<string | null>(null)
  return <DueDate value={date} onValueChange={setDate} today={today} />
}

/**
 * The most common use: one date, next to the button that shows it.
 * Copy `examples/DueDate.tsx`: it is an example, not a package export.
 */
export const ChooseADay: Story = {
  name: 'Choose a due date',
  parameters: framed(520),
  render: () => <DueDateDemo />,
  play: async ({ canvas, userEvent, step }: Context) => {
    const button = canvas.getByRole('button', { name: 'Add due date' })
    await step('Open it: focus starts on today, and nothing is chosen', async () => {
      await userEvent.click(button)
      await opened()
      await expect(screen.getByRole('dialog')).toHaveAccessibleName('Due date')
      await expect(inDialog().getByRole('grid')).toHaveAccessibleName('January 2024')
      await expect(dayButton('Friday, January 19, 2024')).toHaveFocus()
      await expect(dayButton('Friday, January 19, 2024')).toHaveAttribute('aria-current', 'date')
      await expect(screen.getByRole('button', { name: 'Apply' })).toBeDisabled()
    })
    await step('A day that has passed cannot be chosen', async () => {
      await userEvent.click(dayButton('Thursday, January 18, 2024'))
      await expect(screen.queryByRole('button', { pressed: true })).toBeNull()
      await expect(screen.getByRole('button', { name: 'Previous month' })).toHaveAttribute('aria-disabled', 'true')
    })
    await step('Choose with the keyboard, then cancel: nothing changes', async () => {
      dayButton('Friday, January 19, 2024').focus()
      await userEvent.keyboard('{ArrowDown}{Enter}')
      await expect(screen.getByRole('button', { pressed: true })).toHaveAccessibleName('Friday, January 26, 2024')
      await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
      await expect(screen.queryByRole('dialog')).toBeNull()
      await expect(button).toHaveTextContent('Add due date')
      await expect(button).toHaveFocus()
    })
    await step('Apply uses the choice', async () => {
      await userEvent.click(button)
      await opened()
      await expect(screen.queryByRole('button', { pressed: true })).toBeNull()
      await userEvent.click(screen.getByRole('button', { name: 'Next month' }))
      await userEvent.click(dayButton('Thursday, February 29, 2024'))
      await userEvent.click(screen.getByRole('button', { name: 'Apply' }))
      await expect(screen.queryByRole('dialog')).toBeNull()
      await expect(button).toHaveTextContent('Due Feb 29, 2024')
      await expect(button).toHaveFocus()
    })
  },
}

function ReportPeriodDemo() {
  const [period, setPeriod] = useState<DateRange | null>({ start: addDays(today, -6), end: today })
  return <ReportPeriod value={period} onValueChange={setPeriod} today={today} />
}

/**
 * A first and a last day, with quick periods. On a phone it shows one month at a time.
 * Copy `examples/ReportPeriod.tsx`: it is an example, not a package export.
 */
export const ChooseAPeriod: Story = {
  name: 'Choose the period of a report',
  parameters: framed(560),
  render: () => <ReportPeriodDemo />,
  play: async ({ canvas, userEvent, step }: Context) => {
    const button = canvas.getByRole('button', { name: 'Jan 13 – 19, 2024' })
    await step('The current period is marked', async () => {
      await userEvent.click(button)
      await opened()
      await expect(screen.getByRole('button', { name: 'Last 7 days' })).toHaveAttribute('aria-pressed', 'true')
      await expect(screen.getAllByRole('gridcell', { selected: true })).toHaveLength(7)
      await expect(dayButton('Saturday, January 13, 2024, first day')).toHaveFocus()
    })
    await step('A preset fills in the days, and Apply uses them', async () => {
      await userEvent.click(screen.getByRole('button', { name: 'Last 30 days' }))
      await expect(range()).toHaveTextContent('Range: Dec 21, 2023 – Jan 19, 2024')
      await expect(button).toHaveTextContent('Jan 13 – 19, 2024')
      await userEvent.click(screen.getByRole('button', { name: 'Apply' }))
      await expect(button).toHaveTextContent('Dec 21, 2023 – Jan 19, 2024')
    })
    await step('Choose the last day first: the order does not matter', async () => {
      await userEvent.click(button)
      await opened()
      await userEvent.click(dayButton('Friday, January 12, 2024'))
      await expect(range()).toHaveTextContent('Range: Jan 12, 2024 – …')
      await expect(screen.getByRole('button', { name: 'Apply' })).toBeDisabled()
      await expect(screen.queryByRole('button', { name: 'Last 30 days', pressed: true })).toBeNull()
      await userEvent.click(dayButton('Tuesday, January 9, 2024'))
      await expect(range()).toHaveTextContent('Range: Jan 9 – 12, 2024')
      await userEvent.click(screen.getByRole('button', { name: 'Apply' }))
      await expect(button).toHaveTextContent('Jan 9 – 12, 2024')
    })
    await step('All time has no days', async () => {
      await userEvent.click(button)
      await opened()
      await userEvent.click(screen.getByRole('button', { name: 'All time' }))
      await expect(screen.queryByRole('gridcell', { selected: true })).toBeNull()
      await userEvent.click(screen.getByRole('button', { name: 'Apply' }))
      await expect(button).toHaveTextContent('All time')
    })
    await step('The days stay in place while people choose', async () => {
      await userEvent.click(button)
      await opened()
      const dialog = screen.getByRole('dialog')
      await waitFor(() => expect(dialog.getAnimations()).toHaveLength(0))
      const before = dialog.getBoundingClientRect().height
      await expect(range()).toHaveTextContent('Range: –')
      await userEvent.click(dayButton('Tuesday, January 9, 2024'))
      await expect(dialog.getBoundingClientRect().height).toBe(before)
      await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    })
  },
}

const request = fn()

/**
 * Use `inline` in a form. Each choice counts at once, so the form has the only button.
 * Copy `examples/TimeOffForm.tsx`: it is an example, not a package export.
 */
export const InAForm: Story = {
  name: 'Choose dates in a form',
  parameters: gallery,
  render: () => <TimeOffForm onSubmit={request} today={today} markedDates={{ '2024-01-16': 'Team day' }} />,
  play: async ({ canvas, userEvent, step }: Context) => {
    request.mockClear()
    await step('Say what is missing', async () => {
      await expect(canvas.queryByRole('button', { name: 'Apply' })).toBeNull()
      await userEvent.click(canvas.getByRole('button', { name: 'Request time off' }))
      await expect(canvas.getByRole('alert')).toHaveTextContent('Choose a first and a last day.')
    })
    await step('A range can include a weekend, but not start on one', async () => {
      await userEvent.click(dayButton('Saturday, January 20, 2024'))
      await expect(canvas.queryByRole('button', { pressed: true })).toBeNull()
      await userEvent.click(dayButton('Tuesday, January 16, 2024, Team day'))
      await userEvent.click(dayButton('Monday, January 22, 2024'))
      await expect(canvas.queryByRole('alert')).toBeNull()
      await expect(canvas.getByText(/^Range:/)).toHaveTextContent('Range: Jan 16 – 22, 2024')
      await userEvent.click(canvas.getByRole('button', { name: 'Request time off' }))
      await expect(request).toHaveBeenCalledWith({ start: '2024-01-16', end: '2024-01-22' })
    })
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

const december = { start: '2023-12-18', end: '2024-01-07' }
const marks = { '2023-12-08': '1 event', '2024-01-11': '2 events', '2024-01-16': '2 events' }
const presets = ['Today', 'Last 7 days', 'Last 30 days', 'Last 3 months', 'Last 12 months', 'Month to date', 'Year to date']
const settled = (element: Element) => waitFor(() => expect(element.querySelector('dialog')!.getAnimations({ subtree: true })).toHaveLength(0))

export const DateDialog: Story = {
  name: 'Figma Matrix · date picker',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="date-picker-story-page">
    <DatePicker open onOpenChange={fn()} value="2024-01-11" onValueChange={fn()} markedDates={{ '2024-01-16': '2 events' }} today={today} />
  </div>,
  play: async ({ canvasElement }: Context) => {
    await settled(canvasElement)
    const box = (selector: string) => canvasElement.querySelector(selector)!.getBoundingClientRect()
    // Figma: 368 × 432, days of 40 px with 8 px between them, and a footer of 68.
    if (window.innerWidth > 400) await expect([box('dialog').width, box('dialog').height]).toEqual([368, 432])
    if (window.innerWidth > 400) await expect([box('[data-date]').width, box('[data-date]').height]).toEqual([40, 40])
    await expect(box('.ads-date-picker__footer').height).toBe(68)
  },
}

export const RangeDialog: Story = {
  name: 'Figma Matrix · range picker',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="date-picker-story-page">
    <DateRangePicker open onOpenChange={fn()} value={december} onValueChange={fn()} markedDates={marks} today={today}>
      <DateRangePreset {...december}>Today</DateRangePreset>
      {presets.slice(1).map((name) => <DateRangePreset key={name} start={today} end={today}>{name}</DateRangePreset>)}
      <DateRangePreset>All time</DateRangePreset>
    </DateRangePicker>
  </div>,
  play: async ({ canvasElement }: Context) => {
    await settled(canvasElement)
    const panel = canvasElement.querySelector('.ads-date-picker__panel')!
    const grids = canvasElement.querySelectorAll('table').length
    if (window.innerWidth >= 968) {
      await expect([panel.clientWidth, panel.clientHeight]).toEqual([936, 432])
      await expect(grids).toBe(2)
      // One button on each side, not four.
      await expect(screen.getAllByRole('button', { name: /month$/ })).toHaveLength(2)
    } else if (window.innerWidth < 768) {
      await expect(grids).toBe(1)
    }
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(Math.max(window.innerWidth, 1232))
  },
}

const changed = fn()
const closing = fn()

export const Keyboard: Story = {
  name: 'Move with the keyboard, inside the limits',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <PlaygroundDemo inline value="2024-01-11" onValueChange={changed} today={today} min="2023-01-20" max="2024-03-15"
    isDateDisabled={(date) => date === '2024-01-12'} />,
  play: async ({ canvas, userEvent, step }: Context) => {
    changed.mockClear()
    const press = async (keys: string, date: string) => {
      await userEvent.keyboard(keys)
      await expect(focusedDate()).toBe(date)
    }
    await step('One day is in the tab order', async () => {
      await expect(document.querySelectorAll('[data-date][tabindex="0"]')).toHaveLength(1)
      dayButton('Thursday, January 11, 2024').focus()
    })
    await step('Days and weeks', async () => {
      await press('{ArrowRight}', '2024-01-12')
      // An unavailable day can be reached, so people learn that it is there. It cannot be chosen.
      await userEvent.keyboard('{Enter}')
      await expect(changed).not.toHaveBeenCalled()
      await press('{ArrowDown}', '2024-01-19')
      await press('{Home}', '2024-01-15')
      await press('{End}', '2024-01-21')
      await press('{ArrowUp}{ArrowLeft}', '2024-01-13')
    })
    await step('Months and years', async () => {
      await press('{ArrowUp}{ArrowUp}', '2023-12-30')
      await expect(canvas.getByRole('grid', { name: 'December 2023' })).toBeVisible()
      await press('{PageDown}', '2024-01-30')
      await press('{PageDown}', '2024-02-29')
      await press('{Shift>}{PageUp}{/Shift}', '2023-02-28')
    })
    await step('The limits stop it', async () => {
      await press('{PageUp}', '2023-01-28')
      await press('{PageUp}', '2023-01-20')
      await press('{ArrowLeft}', '2023-01-20')
      await expect(canvas.getByRole('button', { name: 'Previous month' })).toHaveAttribute('aria-disabled', 'true')
      await press('{Shift>}{PageDown}{PageDown}{/Shift}', '2024-03-15')
      await expect(canvas.getByRole('button', { name: 'Next month' })).toHaveAttribute('aria-disabled', 'true')
      await userEvent.keyboard(' ')
      await expect(changed).toHaveBeenLastCalledWith('2024-03-15')
    })
    await step('The buttons keep the focus while the months change', async () => {
      const previous = canvas.getByRole('button', { name: 'Previous month' })
      await userEvent.click(previous)
      await userEvent.click(previous)
      await expect(canvas.getByRole('grid', { name: 'January 2024' })).toBeVisible()
      await expect(previous).toHaveFocus()
      await userEvent.tab()
      await userEvent.tab()
      await expect(focusedDate()).toBe('2024-01-19')
    })
  },
}

export const Behavior: Story = {
  name: 'Close, choose at once and stay next to the button',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: function Render() {
    const [open, setOpen] = useState(false)
    const [value, setValue] = useState<DateRange | null>(null)
    const [anchor] = useState(() => ({ current: null as HTMLButtonElement | null }))
    return <div style={{ paddingInlineStart: 40 }}>
      <Button ref={anchor} onClick={() => setOpen(true)}>Open</Button>
      <DateRangePicker instant months={1} anchor={anchor} open={open} onOpenChange={(next) => { closing(next); setOpen(next) }}
        value={value} onValueChange={(next) => { changed(next); setValue(next) }} today={today} />
    </div>
  },
  play: async ({ canvas, userEvent, step }: Context) => {
    changed.mockClear()
    closing.mockClear()
    const button = canvas.getByRole('button', { name: 'Open' })
    await step('It opens below the button', async () => {
      await userEvent.click(button)
      await opened()
      const dialog = screen.getByRole('dialog')
      await waitFor(() => expect(dialog.getAnimations()).toHaveLength(0))
      const [a, b] = [button.getBoundingClientRect(), dialog.getBoundingClientRect()]
      if (window.innerWidth >= 640 && window.innerHeight > 560) await expect([b.left - a.left, b.top - a.bottom]).toEqual([0, 8])
      await expect(closing).not.toHaveBeenCalled()
    })
    await step('The days between show before the last one is chosen', async () => {
      await userEvent.click(dayButton('Monday, January 15, 2024'))
      await userEvent.keyboard('{ArrowDown}{ArrowRight}')
      await expect(document.querySelectorAll('.ads-date-picker__day--in-range')).toHaveLength(9)
      await expect(screen.getAllByRole('gridcell', { selected: true })).toHaveLength(1)
      await expect(changed).not.toHaveBeenCalled()
    })
    await step('With instant, the last day closes it', async () => {
      await userEvent.keyboard('{Enter}')
      await expect(changed).toHaveBeenCalledWith({ start: '2024-01-15', end: '2024-01-23' })
      await expect(screen.queryByRole('dialog')).toBeNull()
      await expect(button).toHaveFocus()
    })
    await step('Escape, the overlay and the back gesture close it and change nothing', async () => {
      changed.mockClear()
      await userEvent.click(button)
      await userEvent.keyboard('{Enter}{Escape}')
      await expect(screen.queryByRole('dialog')).toBeNull()
      await userEvent.click(button)
      const dialog = screen.getByRole<HTMLDialogElement>('dialog')
      await fireEvent.mouseDown(dialog)
      await fireEvent.click(dialog)
      await expect(dialog.open).toBe(false)
      await userEvent.click(button)
      await fireEvent(dialog, new Event('cancel', { cancelable: true }))
      await expect(dialog.open).toBe(false)
      await expect(changed).not.toHaveBeenCalled()
    })
    await step('Opening it again right after closing keeps it open', async () => {
      const dialog = document.querySelector('dialog')!
      button.click()
      await waitFor(() => expect(dialog.open).toBe(true))
      // The browser sends the close event later, when the dialog can be open again.
      const closed = new Promise((resolve) => dialog.addEventListener('close', resolve, { once: true }))
      dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
      await Promise.resolve()
      await expect(dialog.open).toBe(false)
      button.click()
      await closed
      await new Promise((resolve) => setTimeout(resolve, 50))
      await expect(dialog.open).toBe(true)
    })
  },
}

export const ThemeSurfaces: Story = {
  name: 'Use readable colors in every theme',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="date-picker-story-themes">{(['light', 'dark'] as const).flatMap((mode) => (['blue', 'purple', 'orange', 'sky'] as const).map((brand) =>
    <div key={`${mode}-${brand}`} data-color-scope="" data-color-mode={mode} data-color-brand={brand} data-color-neutral="gray" className="date-picker-story-theme">
      <DateRangePicker inline months={1} aria-label={`${mode} ${brand}`} value={{ start: '2024-01-10', end: '2024-01-16' }} onValueChange={fn()}
        markedDates={marks} max="2024-01-26" today={today} />
    </div>))}</div>,
}

export const LanguagesAndNarrow: Story = {
  name: 'Fit a phone, other languages and right to left',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="date-picker-story-row">
    {([['es-MX', 'sunday', 'ltr'], ['ja-JP', 'sunday', 'ltr'], ['ar-EG', 'saturday', 'rtl']] as const).map(([locale, weekStart, dir]) =>
      <div key={locale} dir={dir} lang={locale} className="date-picker-story-narrow">
        <DateRangePicker inline aria-label={locale} locale={locale} weekStart={weekStart} today={today}
          value={{ start: '2024-06-12', end: '2024-06-18' }} onValueChange={fn()}>
          <DateRangePreset start={today} end={today}>Last 12 months</DateRangePreset>
          <DateRangePreset start={addDays(today, -6)} end={today}>Last 30 days</DateRangePreset>
          <DateRangePreset>All time</DateRangePreset>
        </DateRangePicker>
      </div>)}
  </div>,
  play: async ({ canvas, canvasElement, userEvent }: Context) => {
    for (const panel of canvasElement.querySelectorAll<HTMLElement>('.ads-date-picker__panel')) {
      await expect(panel.getBoundingClientRect().width).toBe(288)
      await expect(panel.scrollWidth).toBe(288)
      await expect(panel.querySelectorAll('table')).toHaveLength(1)
    }
    const spanish = within(canvas.getByRole('group', { name: 'es-MX' }))
    await expect(spanish.getByRole('grid')).toHaveAccessibleName('junio de 2024')
    await expect(spanish.getAllByRole('columnheader')[0]).toHaveAccessibleName('domingo')
    // June 2024 starts on a Saturday, so it needs six weeks.
    await expect(spanish.getAllByRole('row')).toHaveLength(7)
    const arabic = canvas.getByRole('group', { name: 'ar-EG' })
    // Two letters would be the same for every day.
    await expect(new Set(within(arabic).getAllByRole('columnheader').slice(0, 3).map((header) => header.textContent)).size).toBeGreaterThan(1)
    arabic.querySelector<HTMLElement>('[data-date="2024-06-12"]')!.focus()
    await userEvent.keyboard('{ArrowLeft}')
    await expect(focusedDate()).toBe('2024-06-13')
  },
}

export const Contract: Story = {
  name: 'Dates as text, and mistakes in untyped code',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => {
    const Untyped = DatePicker as unknown as ComponentType<Record<string, unknown>>
    const UntypedRange = DateRangePicker as unknown as ComponentType<Record<string, unknown>>
    return <div className="date-picker-story-row">
      <Untyped inline aria-label="Untyped" value={new Date()} onChange={fn()} disabled today={today} />
      <UntypedRange inline months={1} aria-label="Untyped range" value={{ start: '2024-01-20', end: '2024-01-15' }} today={today} weekStart="friday" />
    </div>
  },
  play: async ({ canvas, step }: Context) => {
    await step('Untyped code still shows a calendar', async () => {
      const group = canvas.getByRole('group', { name: 'Untyped' })
      await expect(group).not.toHaveAttribute('disabled')
      await expect(within(group).getByRole('grid')).toHaveAccessibleName('January 2024')
      await expect(within(canvas.getByRole('group', { name: 'Untyped range' })).getAllByRole('gridcell', { selected: true })).toHaveLength(6)
    })
    await step('Helpers', async () => {
      await expect(toDateValue(new Date(2024, 0, 31, 23, 59))).toBe('2024-01-31')
      await expect([addDays('2024-02-28', 1), addDays('2024-01-01', -1)]).toEqual(['2024-02-29', '2023-12-31'])
      await expect([addMonths('2024-01-31', 1), addMonths('2024-01-15', -12), addMonths('2023-12-31', 2)]).toEqual(['2024-02-29', '2023-01-15', '2024-02-29'])
      await expect(formatDate('2024-01-11')).toBe('Jan 11, 2024')
      await expect(formatDate('2024-01-11', { locale: 'es-MX', month: 'long', day: 'numeric' })).toBe('11 de enero')
      await expect(formatDate('soon')).toBe('soon')
      await expect(formatDateRange(december).replace(/\s/g, ' ')).toBe('Dec 18, 2023 – Jan 7, 2024')
      await expect(formatDateRange({ start: today, end: today })).toBe('Jan 19, 2024')
    })
    await step('Warnings', async () => {
      const ok = { inline: true, value: '2024-01-11', onValueChange: fn() }
      await expect(getDatePickerIssues(ok)).toEqual([])
      await expect(getDatePickerIssues({ ...ok, inline: false, open: true, onOpenChange: fn() })).toEqual([])
      await expect(getDatePickerIssues({ ...ok, value: new Date() })[0]).toContain('Use toDateValue(date)')
      await expect(getDatePickerIssues({ ...ok, value: '01/11/2024' })[0]).toContain('is not a date')
      await expect(getDatePickerIssues({ ...ok, value: '2024-02-30' })[0]).toContain('is not a date')
      await expect(getDatePickerIssues({ inline: true, onChange: fn() })[0]).toContain('onChange is ignored')
      await expect(getDatePickerIssues({ onValueChange: fn() })[0]).toContain('needs open and onOpenChange')
      await expect(getDatePickerIssues({ onValueChange: fn(), open: true })[0]).toContain('needs onOpenChange')
      await expect(getDatePickerIssues({ ...ok, open: true })[0]).toContain('open is ignored')
      await expect(getDatePickerIssues({ ...ok, min: '2024-02-01', max: '2024-01-01' })[0]).toContain('min is after max')
      await expect(getDatePickerIssues({ ...ok, markedDates: { '2024-01-16': '' }, weekStart: 'friday' })).toHaveLength(2)
      await expect(getDateRangePickerIssues({ ...ok, value: december })).toEqual([])
      await expect(getDateRangePickerIssues({ ...ok, value: null })).toEqual([])
      await expect(getDateRangePickerIssues({ ...ok, value: { start: today } })[0]).toContain('needs a start and an end')
      await expect(getDateRangePickerIssues({ ...ok, value: { start: december.end, end: december.start } })[0]).toContain('start is after')
      await expect(getDateRangePresetIssues({ children: 'All time' }, true)).toEqual([])
      await expect(getDateRangePresetIssues({ start: today }, false)).toHaveLength(3)
    })
  },
}

