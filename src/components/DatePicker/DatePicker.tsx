import {
  Children, createContext, use, useId, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState,
} from 'react'
import type { CSSProperties, HTMLAttributes, KeyboardEvent, ReactNode, Ref, RefObject } from 'react'
import { Icon } from '../../icons'
import { cx, devWarn } from '../../internal/devWarn'
import { Button } from '../Button'
import { CompactButton } from '../CompactButton'
import {
  addDays, addMonths, formatDate, formatDateRange, isDateValue, monthOf, shiftMonth, toDateValue, weekdayNames, weekdayOf, weeksOf,
} from './dates'
import type { DateRange } from './dates'
import { datePickerDefaults, dateRangePickerDefaults } from './DatePicker.defaults'
import { getDatePickerIssues, getDateRangePickerIssues, getDateRangePresetIssues, weekStarts } from './DatePicker.contract'
import './DatePicker.css'

/** First day of the week. */
export type WeekStart = 'monday' | 'sunday' | 'saturday'

interface CalendarProps extends Omit<HTMLAttributes<HTMLElement>, 'children' | 'defaultValue' | 'onChange' | 'role'> {
  /** First day people can choose, as `YYYY-MM-DD`. */
  min?: string
  /** Last day people can choose. For reports, use today: `max={toDateValue(new Date())}`. */
  max?: string
  /** Return `true` for days people cannot choose, such as weekends. Say why next to the field. */
  isDateDisabled?: (date: string) => boolean
  /** Days with a dot, and what the dot means: `{ '2024-01-16': '2 events' }`. Screen readers read the words. */
  markedDates?: Record<string, string>
  /**
   * First day of the week: `monday`, `sunday` or `saturday`.
   * @default 'monday'
   */
  weekStart?: WeekStart
  /**
   * Language of the months and days, such as `es-MX`. Translate the labels too.
   * @default 'en-US'
   */
  locale?: string
  /** The day marked as today. Set it when the account has a time zone of its own, or in tests. */
  today?: string
  /**
   * Name of the previous month button for screen readers.
   * @default 'Previous month'
   */
  previousLabel?: string
  /**
   * Name of the next month button for screen readers.
   * @default 'Next month'
   */
  nextLabel?: string
  /**
   * The button that closes it and changes nothing.
   * @default 'Cancel'
   */
  cancelLabel?: string
  /**
   * The button that uses the choice.
   * @default 'Apply'
   */
  applyLabel?: string
  /** The `<dialog>`, or a `<div>` with `inline`. */
  ref?: Ref<HTMLElement>
}

interface CalendarDialogProps {
  /**
   * Shows the calendar inside the page instead of over it, such as in a form. Each choice counts at
   * once, without Cancel and Apply.
   * @default false
   */
  inline?: false
  /** Whether it is open. */
  open: boolean
  /** Runs with `false` on Cancel, Apply, Escape and a click outside. */
  onOpenChange: (open: boolean) => void
  /** The button or field it opens next to: `anchor={buttonRef}`. Without it, and on phones, it opens in the middle of the window. */
  anchor?: RefObject<HTMLElement | null>
  /**
   * Choosing is enough: it closes at once, without Cancel and Apply. Use it when a wrong choice is
   * easy to change.
   * @default false
   */
  instant?: boolean
}

interface CalendarInlineProps {
  /** Shows the calendar inside the page instead of over it. */
  inline: true
  open?: never
  onOpenChange?: never
  anchor?: never
  instant?: never
}

interface DatePickerBaseProps extends CalendarProps {
  /** The chosen day as `YYYY-MM-DD`, or `null`. Show it with `formatDate(value)`. */
  value: string | null
  /** Runs with the day people choose, as `YYYY-MM-DD`. */
  onValueChange: (value: string) => void
  /**
   * Name for screen readers. Say what the date is for: "Due date".
   * @default 'Choose a date'
   */
  'aria-label'?: string
}

interface DateRangePickerBaseProps extends CalendarProps {
  /** The first and last day, `{ start: '2024-01-01', end: '2024-01-07' }`, or `null`. Show it with `formatDateRange(value)`. */
  value: DateRange | null
  /** Runs with the days people choose. It is `null` only for a preset without dates, such as "All time". */
  onValueChange: (value: DateRange | null) => void
  /** `DateRangePreset`s: periods people choose often, such as "Last 7 days". */
  children?: ReactNode
  /**
   * Name for screen readers. Say what the dates are for: "Report period".
   * @default 'Choose dates'
   */
  'aria-label'?: string
  /**
   * Months side by side. Use `1` for short ranges, such as a stay or an event. When there is no
   * room for two, one shows.
   * @default 2
   */
  months?: 1 | 2
  /**
   * Text before the chosen dates.
   * @default 'Range'
   */
  rangeLabel?: string
  /**
   * Added to the name of the first day for screen readers.
   * @default 'first day'
   */
  startLabel?: string
  /**
   * Added to the name of the last day for screen readers.
   * @default 'last day'
   */
  endLabel?: string
  /**
   * Name of the list of presets for screen readers.
   * @default 'Quick periods'
   */
  presetsLabel?: string
}

export type DatePickerProps = DatePickerBaseProps & (CalendarDialogProps | CalendarInlineProps)
export type DateRangePickerProps = DateRangePickerBaseProps & (CalendarDialogProps | CalendarInlineProps)

export interface DateRangePresetProps extends Omit<HTMLAttributes<HTMLButtonElement>, 'children' | 'onClick' | 'aria-pressed'> {
  /** The period in two or three words: "Last 7 days". */
  children: string
  /** First day, as `YYYY-MM-DD`. Leave `start` and `end` out for a period without limits, such as "All time". */
  start?: string
  /** Last day, as `YYYY-MM-DD`. */
  end?: string
}

/** What an untyped caller might pass. Removed, so it never reaches the DOM. */
type UnsupportedProps = { onChange?: unknown; defaultValue?: unknown; disabled?: unknown }

/**
 * A calendar to choose one day: a due date, an appointment. It opens next to a button or a field, or
 * shows in the page with `inline`.
 *
 * Use DateRangePicker for a first and a last day. For dates far away, such as a birthday, typing is
 * faster: use TextInput.
 * @example
 * ```tsx
 * import { Button, DatePicker, formatDate, Icon } from '@joseebasanta/agentic-design-system'
 *
 * const button = useRef<HTMLButtonElement>(null)
 *
 * <Button ref={button} appearance="neutral" visualStyle="stroke" leadingIcon={<Icon name="calendar-line" size={20} />}
 *   aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
 *   {date ? formatDate(date) : 'Add due date'}
 * </Button>
 * <DatePicker aria-label="Due date" anchor={button} open={open} onOpenChange={setOpen} value={date} onValueChange={setDate} />
 * ```
 */
export function DatePicker(props: DatePickerProps) {
  const {
    value: requestedValue,
    onValueChange,
    'aria-label': label = datePickerDefaults['aria-label'],
    inline = datePickerDefaults.inline,
    instant = datePickerDefaults.instant,
    open = false,
    onOpenChange,
    anchor,
    ref,
    cancelLabel = datePickerDefaults.cancelLabel,
    applyLabel = datePickerDefaults.applyLabel,
    min, max, isDateDisabled, markedDates, weekStart, locale, today, previousLabel, nextLabel,
    onChange: _onChange,
    defaultValue: _defaultValue,
    disabled: _disabled,
    ...attributes
  } = props as DatePickerProps & UnsupportedProps
  devWarn('DatePicker', getDatePickerIssues(props))
  const value = isDateValue(requestedValue) ? requestedValue : null
  const close = () => onOpenChange?.(false)

  return (
    <Surface {...attributes} rootRef={ref} label={label} inline={inline} open={open} onOpenChange={onOpenChange} anchor={anchor}>
      <DateBody value={value} atOnce={inline || instant} onCancel={close} cancelLabel={cancelLabel} applyLabel={applyLabel}
        onApply={(date) => {
          onValueChange?.(date)
          if (!inline) close()
        }}
        calendar={{ min, max, isDateDisabled, markedDates, weekStart, locale, today, previousLabel, nextLabel }} />
    </Surface>
  )
}

/** Mounted only while the picker shows, so a choice that was not applied is forgotten. */
function DateBody({ value, atOnce, onApply, onCancel, cancelLabel, applyLabel, calendar }: {
  value: string | null
  atOnce: boolean
  onApply: (value: string) => void
  onCancel: () => void
  cancelLabel: string
  applyLabel: string
  calendar: CalendarSettings
}) {
  const [draft, setDraft] = useState(value)
  const chosen = atOnce ? value : draft

  return (
    <div className="ads-date-picker__panel">
      <Calendar {...calendar} count={1} selection={chosen ? { start: chosen, end: chosen } : null} onPick={atOnce ? onApply : setDraft} />
      {!atOnce && (
        <div className="ads-date-picker__footer">
          <Button size="small" appearance="neutral" visualStyle="stroke" onClick={onCancel}>{cancelLabel}</Button>
          <Button size="small" disabled={draft === null} onClick={() => { if (draft) onApply(draft) }}>{applyLabel}</Button>
        </div>
      )}
    </div>
  )
}

interface Presets {
  isPressed: (range: DateRange | null, label: string) => boolean
  choose: (range: DateRange | null, label: string) => void
}

const PresetsContext = createContext<Presets | undefined>(undefined)

/**
 * A calendar to choose a first and a last day: a report period, a stay, time off. Add
 * `DateRangePreset`s for periods people choose often.
 *
 * Use DatePicker for one day, and ButtonGroup when people only need three or four fixed periods.
 * @example
 * ```tsx
 * import { addDays, DateRangePicker, DateRangePreset, toDateValue } from '@joseebasanta/agentic-design-system'
 *
 * const today = toDateValue(new Date())
 *
 * <DateRangePicker aria-label="Report period" anchor={button} max={today}
 *   open={open} onOpenChange={setOpen} value={period} onValueChange={setPeriod}>
 *   <DateRangePreset start={today} end={today}>Today</DateRangePreset>
 *   <DateRangePreset start={addDays(today, -6)} end={today}>Last 7 days</DateRangePreset>
 *   <DateRangePreset>All time</DateRangePreset>
 * </DateRangePicker>
 * ```
 */
export function DateRangePicker(props: DateRangePickerProps) {
  const {
    value: requestedValue,
    onValueChange,
    children,
    'aria-label': label = dateRangePickerDefaults['aria-label'],
    months = dateRangePickerDefaults.months,
    inline = dateRangePickerDefaults.inline,
    instant = dateRangePickerDefaults.instant,
    open = false,
    onOpenChange,
    anchor,
    ref,
    cancelLabel = dateRangePickerDefaults.cancelLabel,
    applyLabel = dateRangePickerDefaults.applyLabel,
    rangeLabel = dateRangePickerDefaults.rangeLabel,
    startLabel = dateRangePickerDefaults.startLabel,
    endLabel = dateRangePickerDefaults.endLabel,
    presetsLabel = dateRangePickerDefaults.presetsLabel,
    min, max, isDateDisabled, markedDates, weekStart, locale, today, previousLabel, nextLabel,
    onChange: _onChange,
    defaultValue: _defaultValue,
    disabled: _disabled,
    ...attributes
  } = props as DateRangePickerProps & UnsupportedProps
  devWarn('DateRangePicker', getDateRangePickerIssues(props))
  const root = useRef<HTMLElement>(null)
  useImperativeHandle(ref, () => root.current!, [])
  const space = useSpace(root, inline)
  const presets = Children.toArray(children)
  const count = months === 1 || space < 2 * monthWidth ? 1 : 2
  const close = () => onOpenChange?.(false)

  return (
    <Surface {...attributes} rootRef={root} label={label} inline={inline} open={open} onOpenChange={onOpenChange} anchor={anchor}>
      <RangeBody value={toRange(requestedValue)} atOnce={inline || instant} onCancel={close}
        onApply={(range) => {
          onValueChange?.(range)
          if (!inline) close()
        }}
        count={count} presets={presets} sideBySide={space >= presetsWidth + count * monthWidth}
        labels={{ cancelLabel, applyLabel, rangeLabel, startLabel, endLabel, presetsLabel }}
        calendar={{ min, max, isDateDisabled, markedDates, weekStart, locale, today, previousLabel, nextLabel }} />
    </Surface>
  )
}

function toRange(value: DateRange | null | undefined): DateRange | null {
  if (!isDateValue(value?.start) || !isDateValue(value?.end)) return null
  return ordered(value.start, value.end)
}

const ordered = (one: string, other: string): DateRange => (one <= other ? { start: one, end: other } : { start: other, end: one })

function RangeBody({ value, atOnce, onApply, onCancel, count, presets, sideBySide, labels, calendar }: {
  value: DateRange | null
  atOnce: boolean
  onApply: (value: DateRange | null) => void
  onCancel: () => void
  count: 1 | 2
  presets: ReactNode[]
  sideBySide: boolean
  labels: Record<'cancelLabel' | 'applyLabel' | 'rangeLabel' | 'startLabel' | 'endLabel' | 'presetsLabel', string>
  calendar: CalendarSettings
}) {
  const [draft, setDraft] = useState(value)
  /** The first day, while people have not chosen the last one. */
  const [first, setFirst] = useState<string>()
  /** Two presets can mean the same days, such as "Today" and "Month to date" on the 1st. */
  const [preset, setPreset] = useState<string>()
  const chosen = atOnce ? value : draft
  const { locale } = calendar

  const choose = (range: DateRange | null, name?: string) => {
    setFirst(undefined)
    setPreset(name)
    if (atOnce) onApply(range)
    else setDraft(range)
  }
  const context: Presets = {
    isPressed: (range, name) => first === undefined && range?.start === chosen?.start && range?.end === chosen?.end
      && (preset === undefined || preset === name),
    choose,
  }
  const text = first !== undefined ? `${formatDate(first, { locale })} – …` : chosen && formatDateRange(chosen, { locale })
  // With nothing chosen the line still shows, so the calendar does not move when the first day is chosen.
  const shown = text || (atOnce ? null : '–')
  const summary = (
    <p role="status" className={cx('ads-type-paragraph-sm ads-date-picker__range', atOnce && 'ads-date-picker__range--hidden')}>
      {shown && <>{labels.rangeLabel}: <span className="ads-type-label-sm">{shown}</span></>}
    </p>
  )

  return (
    <div className={cx('ads-date-picker__panel', sideBySide && presets.length > 0 && 'ads-date-picker__panel--side', count === 2 && 'ads-date-picker__panel--wide')}>
      {presets.length > 0 && (
        <div role="group" aria-label={labels.presetsLabel} className="ads-date-picker__presets">
          <PresetsContext value={context}>{presets}</PresetsContext>
        </div>
      )}
      <div className="ads-date-picker__content">
        <Calendar {...calendar} range count={count} startLabel={labels.startLabel} endLabel={labels.endLabel} first={first}
          selection={first !== undefined ? { start: first, end: first } : chosen}
          onPick={(date) => {
            if (first === undefined) {
              setPreset(undefined)
              setFirst(date)
            } else {
              choose(ordered(first, date))
            }
          }} />
        {atOnce ? summary : (
          <div className="ads-date-picker__footer ads-date-picker__footer--range">
            {summary}
            <Button size="small" appearance="neutral" visualStyle="stroke" onClick={onCancel}>{labels.cancelLabel}</Button>
            <Button size="small" disabled={first !== undefined} onClick={() => (draft === null && value === null ? onCancel() : onApply(draft))}>
              {labels.applyLabel}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

/**
 * A period people choose often, in the list of a DateRangePicker. Your code says which days it means.
 * @example
 * ```tsx
 * import { addDays, DateRangePreset, toDateValue } from '@joseebasanta/agentic-design-system'
 *
 * const today = toDateValue(new Date())
 *
 * <DateRangePreset start={addDays(today, -29)} end={today}>Last 30 days</DateRangePreset>
 * ```
 */
export function DateRangePreset(props: DateRangePresetProps) {
  const { children, start, end, className, onClick: _onClick, ...attributes } = props as DateRangePresetProps & { onClick?: unknown }
  const presets = use(PresetsContext)
  devWarn('DateRangePreset', getDateRangePresetIssues(props, presets !== undefined))
  const range = start !== undefined && end !== undefined ? toRange({ start, end }) : null

  return (
    <button {...attributes} type="button" aria-pressed={presets?.isPressed(range, children) ?? false}
      className={cx('ads-type-label-sm', 'ads-date-range-preset', className)} onClick={() => presets?.choose(range, children)}>
      {children}
    </button>
  )
}

// Layout. Widths from Figma: one month 368, the list of presets 200.

const monthWidth = 368
const presetsWidth = 200
/** Smallest distance to the edge of the window. */
const edge = 16

/** How wide the picker can be: the window, or its place in the page. */
function useSpace(root: RefObject<HTMLElement | null>, inline: boolean) {
  const [space, setSpace] = useState(() => (inline || typeof window === 'undefined' ? Infinity : window.innerWidth - 2 * edge))
  useLayoutEffect(() => {
    const element = root.current
    if (!element) return
    const measure = () => setSpace(inline ? element.clientWidth : window.innerWidth - 2 * edge)
    measure()
    if (!inline) {
      window.addEventListener('resize', measure)
      return () => window.removeEventListener('resize', measure)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [root, inline])
  return space
}

interface SurfaceParts extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  rootRef?: Ref<HTMLElement>
  label: string
  inline: boolean
  open: boolean
  onOpenChange?: (open: boolean) => void
  anchor?: RefObject<HTMLElement | null>
  children: ReactNode
}

/** The dialog next to the anchor, or the place in the page. */
function Surface({ rootRef, label, inline, open, onOpenChange, anchor, children, className, onKeyDown, onMouseDown, onClick, ...attributes }: SurfaceParts) {
  const root = useRef<HTMLElement>(null)
  const pressedOutside = useRef(false)
  useImperativeHandle(rootRef, () => root.current!, [])

  useLayoutEffect(() => {
    const dialog = root.current
    if (inline || !open || !(dialog instanceof HTMLDialogElement)) return
    const target = anchor?.current
    const place = () => placeNextTo(dialog, target)
    if (!dialog.open) dialog.showModal()
    place()
    dialog.querySelector<HTMLElement>('[data-date][tabindex="0"]')?.focus({ preventScroll: true })
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
      if (!dialog.open) return
      dialog.close()
      // Safari does not focus a button on click, so the dialog has nothing to give the focus back to.
      if (document.activeElement === document.body) target?.focus()
    }
  }, [inline, open, anchor])

  const classes = cx('ads-date-picker', inline && 'ads-date-picker--inline', className)
  if (inline) {
    return (
      <div {...attributes} ref={root as Ref<HTMLDivElement>} role="group" aria-label={label} className={classes}
        onKeyDown={onKeyDown} onMouseDown={onMouseDown} onClick={onClick}>
        {children}
      </div>
    )
  }

  return (
    <dialog {...attributes} ref={root as Ref<HTMLDialogElement>} aria-label={label} className={classes}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.key !== 'Escape' || event.defaultPrevented) return
        event.preventDefault()
        event.stopPropagation()
        onOpenChange?.(false)
      }}
      // The back gesture on Android, which sends no key.
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return
        event.preventDefault()
        onOpenChange?.(false)
      }}
      // Browsers may close a dialog by themselves. Tell the product, so `open` stays true to the screen.
      onClose={(event) => { if (open && event.target === event.currentTarget && !event.currentTarget.open) onOpenChange?.(false) }}
      // Only the overlay is the dialog itself.
      onMouseDown={(event) => {
        onMouseDown?.(event)
        pressedOutside.current = event.target === event.currentTarget
      }}
      onClick={(event) => {
        onClick?.(event)
        if (pressedOutside.current && event.target === event.currentTarget) onOpenChange?.(false)
        pressedOutside.current = false
      }}>
      {open && children}
    </dialog>
  )
}

/** Below the anchor, or above it when there is no room. In the middle on phones and without an anchor. */
function placeNextTo(dialog: HTMLDialogElement, anchor: HTMLElement | null | undefined) {
  const anchored = anchor != null && window.innerWidth >= 640
  dialog.classList.toggle('ads-date-picker--anchored', anchored)
  if (!anchored) return
  const gap = 8
  /** Another month can need one more week. */
  const extraWeek = 48
  const target = anchor.getBoundingClientRect()
  const { offsetWidth: width, offsetHeight: height } = dialog
  const { clientWidth, clientHeight } = document.documentElement
  const rtl = getComputedStyle(anchor).direction === 'rtl'
  const left = Math.min(rtl ? target.right - width : target.left, clientWidth - width - edge)
  const below = target.bottom + gap
  const above = target.top - gap - height
  const lowest = clientHeight - height - edge
  const top = below + extraWeek > lowest && above >= edge ? above : Math.min(below, lowest)
  dialog.style.setProperty('--ads-date-picker-left', `${Math.max(edge, left)}px`)
  dialog.style.setProperty('--ads-date-picker-top', `${Math.max(edge, top)}px`)
}

// The months.

type CalendarSettings = Pick<CalendarProps,
  'min' | 'max' | 'isDateDisabled' | 'markedDates' | 'weekStart' | 'locale' | 'today' | 'previousLabel' | 'nextLabel'>

interface MonthsParts extends CalendarSettings {
  count: 1 | 2
  selection: DateRange | null
  onPick: (date: string) => void
  range?: boolean
  /** The first day, while the last one is not chosen. */
  first?: string
  startLabel?: string
  endLabel?: string
}

function Calendar({
  min, max, isDateDisabled, markedDates,
  weekStart = datePickerDefaults.weekStart,
  locale = datePickerDefaults.locale,
  today: requestedToday,
  previousLabel = datePickerDefaults.previousLabel,
  nextLabel = datePickerDefaults.nextLabel,
  count, selection, onPick, range = false, first, startLabel, endLabel,
}: MonthsParts) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const moveFocus = useRef(false)
  const [now] = useState(() => toDateValue(new Date()))
  const today = requestedToday ?? now
  const clamp = (date: string) => (min && date < min ? min : max && date > max ? max : date)

  /** The month people went to. */
  const [month, setMonth] = useState(() => monthToShow(selection, count, clamp(today)))
  const [focused, setFocused] = useState<string>()
  /** The day under the pointer or with focus, to show the range before the last day is chosen. */
  const [cursor, setCursor] = useState<string>()

  // A preset or the page chose other days: go there, unless they show already.
  const selectionKey = `${selection?.start} ${selection?.end}`
  const [shownKey, setShownKey] = useState(selectionKey)
  // With two months and a last day, do not show a month where nothing can be chosen.
  const firstMonth = count === 2 && max && month >= monthOf(max) && (!min || month > monthOf(min)) ? shiftMonth(monthOf(max), -1) : month
  const months = count === 2 ? [firstMonth, shiftMonth(firstMonth, 1)] : [firstMonth]
  const shows = (date: string | undefined) => date !== undefined && months.includes(monthOf(date))
  if (selectionKey !== shownKey) {
    setShownKey(selectionKey)
    if (selection && !shows(selection.start) && !shows(selection.end)) setMonth(monthToShow(selection, count, today))
  }

  const firstWeekday = { sunday: 0, monday: 1, saturday: 6 }[weekStarts.find((option) => option === weekStart) ?? 'monday']
  const names = useMemo(() => weekdayNames(firstWeekday, locale), [firstWeekday, locale])
  const digits = useMemo(() => new Intl.NumberFormat(locale), [locale])
  const isDisabled = (date: string) => date !== clamp(date) || (isDateDisabled?.(date) ?? false)

  // One day is in the tab order. The arrow keys reach the others.
  const tabStop = [focused, selection?.start, selection?.end, clamp(today), clamp(`${months[0]}-01`)].find(shows) ?? `${months[0]}-01`
  useLayoutEffect(() => {
    if (!moveFocus.current) return
    moveFocus.current = false
    root.current?.querySelector<HTMLElement>(`[data-date="${tabStop}"]`)?.focus()
  })

  const band = first !== undefined ? cursor !== undefined && ordered(first, cursor) : range && selection

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    const date = (event.target as HTMLElement).closest<HTMLElement>('[data-date]')?.dataset.date
    if (!date || event.altKey || event.ctrlKey || event.metaKey) return
    const forward = getComputedStyle(event.currentTarget).direction === 'rtl' ? -1 : 1
    const weekday = (weekdayOf(date) - firstWeekday + 7) % 7
    const targets: Record<string, () => string> = {
      ArrowLeft: () => addDays(date, -forward),
      ArrowRight: () => addDays(date, forward),
      ArrowUp: () => addDays(date, -7),
      ArrowDown: () => addDays(date, 7),
      Home: () => addDays(date, -weekday),
      End: () => addDays(date, 6 - weekday),
      PageUp: () => addMonths(date, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(date, event.shiftKey ? 12 : 1),
    }
    if (!Object.hasOwn(targets, event.key)) return
    event.preventDefault()
    const target = clamp(targets[event.key]())
    if (!shows(target)) setMonth(target < months[0] ? monthOf(target) : shiftMonth(monthOf(target), 1 - count))
    moveFocus.current = true
    setFocused(target)
  }

  return (
    <div ref={root} className="ads-date-picker__months" onKeyDown={onKeyDown} onPointerLeave={() => setCursor(undefined)}>
      {months.map((shown, index) => {
        const title = `${id}-${index}`
        return (
          <div key={index} className="ads-date-picker__month">
            <div className="ads-date-picker__header">
              {index === 0 && (
                <CompactButton visualStyle="raised" icon={<Icon name="arrow-left-s-line" />} aria-label={previousLabel}
                  aria-disabled={min !== undefined && shown <= monthOf(min)} onClick={() => setMonth(shiftMonth(shown, -1))} />
              )}
              <div id={title} aria-live="polite" className="ads-type-label-sm ads-date-picker__title">
                {formatDate(`${shown}-01`, { locale, month: 'long', year: 'numeric' })}
              </div>
              {index === count - 1 && (
                <CompactButton visualStyle="raised" icon={<Icon name="arrow-right-s-line" />} aria-label={nextLabel}
                  aria-disabled={max !== undefined && shown >= monthOf(max)} onClick={() => setMonth(shiftMonth(firstMonth, 1))} />
              )}
            </div>
            {/* The roles are written out because CSS lays the table out as a grid, which removes them in some browsers. */}
            <table role="grid" aria-labelledby={title} aria-multiselectable={range || undefined} className="ads-date-picker__grid">
              <thead role="rowgroup">
                <tr role="row" className="ads-date-picker__week">
                  {names.map(({ short, long }) => (
                    <th key={long} role="columnheader" scope="col" aria-label={long} className="ads-type-label-sm ads-date-picker__weekday">{short}</th>
                  ))}
                </tr>
              </thead>
              <tbody role="rowgroup">
                {weeksOf(shown, firstWeekday).map((week) => {
                  const inBand = band ? week.filter((date) => monthOf(date) === shown && date >= band.start && date <= band.end) : []
                  return (
                    <tr key={week[0]} role="row" style={inBand.length > 0 ? bandStyle(week, inBand) : undefined}
                      className={cx('ads-date-picker__week', inBand.length > 0 && 'ads-date-picker__week--band')}>
                      {week.map((date) => {
                        const number = digits.format(Number(date.slice(8)))
                        // Days of the months around it only fill the week. They belong to another page.
                        if (monthOf(date) !== shown) {
                          return <td key={date} role="gridcell" aria-disabled="true"><span aria-hidden="true" className="ads-type-label-sm ads-date-picker__day ads-date-picker__day--outside">{number}</span></td>
                        }
                        const disabled = isDisabled(date)
                        const isStart = date === selection?.start
                        const isEnd = date === selection?.end
                        const marked = markedDates && Object.hasOwn(markedDates, date) ? markedDates[date] : undefined
                        const name = [
                          formatDate(date, { locale, weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }),
                          range && isStart && startLabel,
                          range && isEnd && first === undefined && endLabel,
                          marked,
                        ].filter(Boolean).join(', ')
                        return (
                          <td key={date} role="gridcell" aria-selected={selection !== null && date >= selection.start && date <= selection.end}>
                            <button type="button" data-date={date} tabIndex={date === tabStop ? 0 : -1} aria-label={name}
                              aria-current={date === today ? 'date' : undefined}
                              aria-disabled={disabled || undefined}
                              // Said only for the chosen days, so the others do not all say "not pressed".
                              aria-pressed={isStart || isEnd || undefined}
                              className={cx('ads-type-label-sm ads-date-picker__day', inBand.includes(date) && 'ads-date-picker__day--in-range')}
                              onClick={() => {
                                if (disabled) return
                                setMonth(firstMonth)
                                setFocused(date)
                                onPick(date)
                              }}
                              onFocus={() => setCursor(date)}
                              onPointerEnter={() => setCursor(date)}>
                              {number}
                              {marked !== undefined && <span className="ads-date-picker__dot" />}
                            </button>
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )
      })}
    </div>
  )
}

/** The month of the first day. When the range is longer than what fits, the last day matters more. */
function monthToShow(selection: DateRange | null, count: number, today: string) {
  if (!selection) return monthOf(today)
  const start = monthOf(selection.start)
  const lastPage = shiftMonth(monthOf(selection.end), 1 - count)
  return start > lastPage ? start : lastPage
}

/** One strip behind the days of the week that are in the range. */
function bandStyle(week: string[], inBand: string[]) {
  const start = week.indexOf(inBand[0]) + 1
  return { '--ads-date-picker-band': `${start} / ${start + inBand.length}` } as CSSProperties
}
