/** Runtime defaults. Storybook's Default column reads them. */
export const sliderDefaults = {
  min: 0,
  max: 100,
  step: 1,
  valueDisplay: 'text',
  disabled: false,
} as const

export const rangeSliderDefaults = {
  ...sliderDefaults,
  startLabel: 'Minimum',
  endLabel: 'Maximum',
} as const
