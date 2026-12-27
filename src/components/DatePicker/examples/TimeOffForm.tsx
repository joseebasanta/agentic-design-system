import { useId, useState } from 'react'
import { Button, DateRangePicker, formatDateRange } from '@joseebasanta/agentic-design-system'
import type { DateRange } from '@joseebasanta/agentic-design-system'

export type TimeOffFormProps = {
  onSubmit: (dates: DateRange) => void
  /** Days that matter for the choice, and why: `{ '2024-01-16': 'Team day' }`. */
  markedDates?: Record<string, string>
  today?: string
}

const isWeekend = (date: string) => [0, 6].includes(new Date(`${date}T00:00:00Z`).getUTCDay())

/**
 * Dates inside a form. The calendar is part of the page, so the form has the only button.
 * - People cannot start or end on a weekend. The text says so before they try.
 * - The button stays available. Pressing it too early says what is missing.
 */
export function TimeOffForm({ onSubmit, markedDates, today }: TimeOffFormProps) {
  const id = useId()
  const [dates, setDates] = useState<DateRange | null>(null)
  const [missing, setMissing] = useState(false)

  return (
    <form style={{ display: 'grid', justifyItems: 'start', gap: 'var(--ads-spacing-16)', maxInlineSize: 368 }}
      onSubmit={(event) => {
        event.preventDefault()
        if (dates) onSubmit(dates)
        else setMissing(true)
      }}>
      <div>
        <h3 id={`${id}-title`} className="ads-type-label-md" style={{ margin: 0 }}>Time off</h3>
        <p id={`${id}-hint`} className="ads-type-paragraph-sm" style={{ margin: 0, color: 'var(--ads-color-text-sub-600)' }}>
          Choose your first and last day away. They cannot be on a weekend.
        </p>
      </div>
      <DateRangePicker inline months={1} aria-label="Time off" aria-describedby={missing ? `${id}-hint ${id}-error` : `${id}-hint`}
        value={dates} onValueChange={(next) => { setDates(next); setMissing(false) }}
        isDateDisabled={isWeekend} markedDates={markedDates} today={today} />
      {missing && <p id={`${id}-error`} role="alert" className="ads-type-paragraph-sm" style={{ margin: 0 }}>Choose a first and a last day.</p>}
      {/* Not an alert: the calendar already tells screen readers what was chosen. */}
      {dates && <p className="ads-type-paragraph-sm" style={{ margin: 0 }}>{formatDateRange(dates)}</p>}
      <Button type="submit" size="small">Request time off</Button>
    </form>
  )
}
