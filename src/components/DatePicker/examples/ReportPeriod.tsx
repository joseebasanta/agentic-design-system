import { useRef, useState } from 'react'
import {
  addDays, addMonths, Button, DateRangePicker, DateRangePreset, formatDateRange, Icon, toDateValue,
} from '@joseebasanta/agentic-design-system'
import type { DateRange } from '@joseebasanta/agentic-design-system'

export type ReportPeriodProps = {
  /** `null` means all time. */
  value: DateRange | null
  onValueChange: (value: DateRange | null) => void
  /** Leave it out to use the person's own day. */
  today?: string
}

/**
 * The period of a report, with the ones people choose most in one click.
 * - Both days count, so the last 7 days start 6 days ago.
 * - `max` is today, because there is no data after it.
 */
export function ReportPeriod({ value, onValueChange, today = toDateValue(new Date()) }: ReportPeriodProps) {
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)

  return (
    <>
      <Button ref={button} size="small" appearance="neutral" visualStyle="stroke" leadingIcon={<Icon name="calendar-line" size={20} />}
        aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
        {value ? formatDateRange(value) : 'All time'}
      </Button>
      <DateRangePicker aria-label="Report period" anchor={button} open={open} onOpenChange={setOpen}
        value={value} onValueChange={onValueChange} max={today} today={today}>
        <DateRangePreset start={today} end={today}>Today</DateRangePreset>
        <DateRangePreset start={addDays(today, -6)} end={today}>Last 7 days</DateRangePreset>
        <DateRangePreset start={addDays(today, -29)} end={today}>Last 30 days</DateRangePreset>
        <DateRangePreset start={addDays(addMonths(today, -3), 1)} end={today}>Last 3 months</DateRangePreset>
        <DateRangePreset start={addDays(addMonths(today, -12), 1)} end={today}>Last 12 months</DateRangePreset>
        <DateRangePreset start={`${today.slice(0, 7)}-01`} end={today}>Month to date</DateRangePreset>
        <DateRangePreset start={`${today.slice(0, 4)}-01-01`} end={today}>Year to date</DateRangePreset>
        <DateRangePreset>All time</DateRangePreset>
      </DateRangePicker>
    </>
  )
}
