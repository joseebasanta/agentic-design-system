/**
 * Dates as text: `YYYY-MM-DD`, the format of `<input type="date">`. No time and no time zone, so a
 * date never moves to the day before. Sorting the text sorts the dates.
 */

/** A first and a last day, both included. One day has the same `start` and `end`. */
export interface DateRange {
  /** First day, as `YYYY-MM-DD`. */
  start: string
  /** Last day, as `YYYY-MM-DD`. */
  end: string
}

export type FormatDateOptions = Omit<Intl.DateTimeFormatOptions, 'timeZone'> & {
  /** Language and order, such as `es-MX`. `en-US` by default. */
  locale?: string
}

const day = 86_400_000
const toDate = (value: string) => new Date(`${value}T00:00:00Z`)
const fromDate = (date: Date) => date.toISOString().slice(0, 10)

/** Whether the text is a real date: `2024-02-30` is not. */
export function isDateValue(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = toDate(value)
  return !Number.isNaN(date.getTime()) && fromDate(date) === value
}

/**
 * The day a `Date` shows on the person's own calendar: `toDateValue(new Date())` is today.
 * Do not use `toISOString()` for this: in the evening it can already be tomorrow.
 */
export function toDateValue(date: Date) {
  const pad = (number: number, length = 2) => String(number).padStart(length, '0')
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** `addDays('2024-01-31', 1)` is `2024-02-01`. Use a negative number to go back. */
export function addDays(value: string, days: number) {
  return fromDate(new Date(toDate(value).getTime() + days * day))
}

/** `addMonths('2024-01-31', 1)` is `2024-02-29`: it stays in the month when the day does not exist. */
export function addMonths(value: string, months: number) {
  const month = shiftMonth(monthOf(value), months)
  return `${month}-${String(Math.min(Number(value.slice(8)), daysIn(month))).padStart(2, '0')}`
}

/** `formatDate('2024-01-11')` is "Jan 11, 2024". Takes the options of `Intl.DateTimeFormat`, and `locale`. */
export function formatDate(value: string, options: FormatDateOptions = {}) {
  return isDateValue(value) ? formatter(options).format(toDate(value)) : value
}

/** `formatDateRange({ start: '2023-12-18', end: '2024-01-07' })` is "Dec 18, 2023 – Jan 7, 2024". */
export function formatDateRange({ start, end }: DateRange, options: FormatDateOptions = {}) {
  if (!isDateValue(start) || !isDateValue(end)) return `${start} – ${end}`
  return formatter(options).formatRange(toDate(start), toDate(end))
}

function formatter({ locale = 'en-US', ...options }: FormatDateOptions) {
  const parts = Object.keys(options).length > 0 ? options : { month: 'short', day: 'numeric', year: 'numeric' } as const
  return new Intl.DateTimeFormat(locale, { ...parts, timeZone: 'UTC' })
}

// Months are text too: `YYYY-MM`.

export const monthOf = (value: string) => value.slice(0, 7)

export function shiftMonth(month: string, months: number) {
  const [year, number] = month.split('-').map(Number)
  const date = new Date(toDate('2000-01-01'))
  date.setUTCFullYear(year, number - 1 + months, 1)
  return monthOf(fromDate(date))
}

function daysIn(month: string) {
  return toDate(addDays(`${shiftMonth(month, 1)}-01`, -1)).getUTCDate()
}

/** 0 is Sunday. */
export const weekdayOf = (value: string) => toDate(value).getUTCDay()

/** The days a month page shows: whole weeks, five of them unless the month needs six. */
export function weeksOf(month: string, firstWeekday: number) {
  const first = `${month}-01`
  const before = (weekdayOf(first) - firstWeekday + 7) % 7
  const weeks = Math.max(5, Math.ceil((before + daysIn(month)) / 7))
  return Array.from({ length: weeks }, (_, week) =>
    Array.from({ length: 7 }, (_, index) => addDays(first, week * 7 + index - before)))
}

/** Column titles: "Mo", "Tu". One letter where two would look the same, as in Arabic. */
export function weekdayNames(firstWeekday: number, locale: string) {
  // 2 January 2000 was a Sunday.
  const days = Array.from({ length: 7 }, (_, index) => addDays('2000-01-02', firstWeekday + index))
  const short = days.map((value) => [...formatDate(value, { locale, weekday: 'short' })].slice(0, 2).join(''))
  const unique = new Set(short).size === 7
  return days.map((value, index) => ({
    short: unique ? short[index] : formatDate(value, { locale, weekday: 'narrow' }),
    long: formatDate(value, { locale, weekday: 'long' }),
  }))
}
