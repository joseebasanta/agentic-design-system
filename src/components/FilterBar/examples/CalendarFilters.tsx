import { useRef, useState } from 'react'
import {
  addDays, Button, ButtonGroup, ButtonGroupItem, DateRangePicker, Dropdown, DropdownItem, FilterBar, FilterSearch, formatDateRange, Icon,
} from '@joseebasanta/agentic-design-system'
import type { DateRange } from '@joseebasanta/agentic-design-system'

interface CalendarFiltersProps {
  /** The current day, as YYYY-MM-DD. */
  today: string
  range: DateRange
  onRangeChange: (range: DateRange) => void
  query: string
  onQueryChange: (query: string) => void
}

const periods = [7, 14, 30]

/** The dates of a calendar: today, a common period, or exact days. The search finds a meeting. */
export function CalendarFilters({ today, range, onRangeChange, query, onQueryChange }: CalendarFiltersProps) {
  const periodButton = useRef<HTMLButtonElement>(null)
  const datesButton = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState<'period' | 'dates' | null>(null)
  const lastDays = (days: number) => ({ start: addDays(today, 1 - days), end: today })
  const period = periods.find((days) => lastDays(days).start === range.start && range.end === today)
  const isToday = range.start === today && range.end === today

  return (
    <FilterBar aria-label="Filter the calendar"
      search={<FilterSearch label="Search meetings" value={query} onChange={(event) => onQueryChange(event.target.value)} />}>
      <Button size="small" appearance="neutral" visualStyle="stroke" aria-pressed={isToday} onClick={() => onRangeChange({ start: today, end: today })}>Today</Button>
      <ButtonGroup aria-label="Dates">
        <ButtonGroupItem ref={periodButton} trailingIcon={<Icon name="arrow-down-s-line" />}
          aria-haspopup="menu" aria-expanded={open === 'period'} onClick={() => setOpen(open === 'period' ? null : 'period')}>
          {period ? `Last ${period} days` : 'Period'}
        </ButtonGroupItem>
        <ButtonGroupItem ref={datesButton} leadingIcon={<Icon name="calendar-line" />}
          aria-haspopup="dialog" aria-expanded={open === 'dates'} onClick={() => setOpen('dates')}>
          {formatDateRange(range)}
        </ButtonGroupItem>
      </ButtonGroup>
      <Dropdown anchor={periodButton} open={open === 'period'} onOpenChange={() => setOpen(null)}>
        {periods.map((days) => <DropdownItem key={days} onClick={() => onRangeChange(lastDays(days))}>{`Last ${days} days`}</DropdownItem>)}
      </Dropdown>
      <DateRangePicker aria-label="Calendar dates" anchor={datesButton} open={open === 'dates'} onOpenChange={() => setOpen(null)}
        value={range} onValueChange={(next) => next && onRangeChange(next)} />
    </FilterBar>
  )
}
