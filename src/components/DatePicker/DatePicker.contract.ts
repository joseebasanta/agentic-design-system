import { isDateValue } from './dates'

export const weekStarts = ['monday', 'sunday', 'saturday'] as const

const blank = (value: unknown) => typeof value !== 'string' || !value.trim()

interface CalendarInput {
  value?: unknown
  onValueChange?: unknown
  onChange?: unknown
  inline?: unknown
  open?: unknown
  onOpenChange?: unknown
  min?: unknown
  max?: unknown
  markedDates?: unknown
  weekStart?: unknown
}

function dateIssue(name: string, value: unknown) {
  if (value == null || isDateValue(value)) return []
  if (value instanceof Date) return [`${name} is a Date. Use toDateValue(date), which gives text such as "2024-01-11".`]
  return [`${name}="${String(value)}" is not a date. Use year-month-day, such as "2024-01-11".`]
}

function calendarIssues(props: CalendarInput, name: string) {
  const issues = [...dateIssue('min', props.min), ...dateIssue('max', props.max)]
  if (isDateValue(props.min) && isDateValue(props.max) && props.min > props.max) {
    issues.push('min is after max, so no day can be chosen.')
  }
  if (typeof props.onValueChange !== 'function') {
    issues.push(props.onChange === undefined
      ? 'needs onValueChange. Without it, nothing changes when people choose.'
      : 'onChange is ignored. Use onValueChange, which gets the value.')
  }
  if (props.inline) {
    if (props.open !== undefined) issues.push('open is ignored with inline, because the calendar is always visible in the page.')
  } else if (props.open === undefined) {
    issues.push(`needs open and onOpenChange, such as <${name} open={open} onOpenChange={setOpen}>. To show it in the page, use inline.`)
  } else if (typeof props.onOpenChange !== 'function') {
    issues.push('needs onOpenChange. Without it, Cancel, Apply and Escape cannot close it.')
  }
  if (props.weekStart !== undefined && !weekStarts.some((option) => option === props.weekStart)) {
    issues.push(`weekStart="${String(props.weekStart)}" is not supported. Use ${weekStarts.join(', ')}.`)
  }
  for (const [date, meaning] of Object.entries((props.markedDates ?? {}) as Record<string, unknown>)) {
    issues.push(...dateIssue('a date in markedDates', date))
    if (blank(meaning)) issues.push(`markedDates needs words for ${date}, such as "2 events". Screen readers cannot see the dot.`)
  }
  return issues
}

/** Usage problems TypeScript cannot catch, or that untyped code hits. Reported with devWarn; never thrown. */
export function getDatePickerIssues(props: CalendarInput) {
  return [...dateIssue('value', props.value), ...calendarIssues(props, 'DatePicker')]
}

export function getDateRangePickerIssues(props: CalendarInput) {
  const issues = calendarIssues(props, 'DateRangePicker')
  if (props.value == null) return issues
  const { start, end } = props.value as { start?: unknown; end?: unknown }
  if (start == null || end == null) {
    issues.push('value needs a start and an end: { start: "2024-01-01", end: "2024-01-07" }. Use null when nothing is chosen.')
  }
  issues.push(...dateIssue('value.start', start), ...dateIssue('value.end', end))
  if (isDateValue(start) && isDateValue(end) && start > end) issues.push('value.start is after value.end.')
  return issues
}

export function getDateRangePresetIssues(props: { children?: unknown; start?: unknown; end?: unknown }, inside: boolean) {
  const issues = [...dateIssue('start', props.start), ...dateIssue('end', props.end)]
  if (blank(props.children)) issues.push('needs a label, such as "Last 7 days".')
  if ((props.start == null) !== (props.end == null)) {
    issues.push('needs both start and end. Leave both out for a period without limits, such as "All time".')
  }
  if (!inside) issues.push('must be inside DateRangePicker.')
  return issues
}
