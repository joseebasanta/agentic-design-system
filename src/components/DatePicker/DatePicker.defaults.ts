/** Runtime defaults shared with the Storybook Default column. */
const calendarDefaults = {
  inline: false,
  instant: false,
  weekStart: 'monday',
  locale: 'en-US',
  previousLabel: 'Previous month',
  nextLabel: 'Next month',
  cancelLabel: 'Cancel',
  applyLabel: 'Apply',
} as const

export const datePickerDefaults = {
  ...calendarDefaults,
  'aria-label': 'Choose a date',
} as const

export const dateRangePickerDefaults = {
  ...calendarDefaults,
  'aria-label': 'Choose dates',
  months: 2,
  rangeLabel: 'Range',
  startLabel: 'first day',
  endLabel: 'last day',
  presetsLabel: 'Quick periods',
} as const
