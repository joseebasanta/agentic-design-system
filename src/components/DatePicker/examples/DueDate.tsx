import { useRef, useState } from 'react'
import { Button, DatePicker, formatDate, Icon, toDateValue } from '@joseebasanta/agentic-design-system'

export type DueDateProps = {
  /** The saved date as `YYYY-MM-DD`, or `null`. */
  value: string | null
  onValueChange: (value: string) => void
  /** Leave it out to use the person's own day. */
  today?: string
}

/**
 * One date, from a button that shows the choice.
 * - `min` stops people from choosing a day that has passed.
 * - Never write `new Date(value)` to show it: west of London that is the day before. Use `formatDate`.
 */
export function DueDate({ value, onValueChange, today = toDateValue(new Date()) }: DueDateProps) {
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)

  return (
    <>
      <Button ref={button} size="small" appearance="neutral" visualStyle="stroke" leadingIcon={<Icon name="calendar-line" size={20} />}
        aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
        {value ? `Due ${formatDate(value)}` : 'Add due date'}
      </Button>
      <DatePicker aria-label="Due date" anchor={button} open={open} onOpenChange={setOpen}
        value={value} onValueChange={onValueChange} min={today} today={today} />
    </>
  )
}
