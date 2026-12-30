/** Runtime defaults shared with the Storybook Default column. */
export const selectDefaults = {
  size: 'medium',
  placeholder: 'Select an option',
  required: false,
  disabled: false,
} as const

export const compactSelectDefaults = {
  size: 'medium',
  placeholder: 'Select',
  align: 'start',
  disabled: false,
} as const

export const inlineSelectDefaults = {
  placeholder: 'Select',
  align: 'start',
  disabled: false,
} as const

export const selectOptionDefaults = {
  disabled: false,
} as const
