/** Runtime defaults shared with the Storybook Default column. */
export const alertDefaults = {
  status: 'information',
  visualStyle: 'lighter',
  size: 'small',
  hideIcon: false,
  announce: false,
  dismissLabel: 'Dismiss',
} as const

/** Accessible status names read before the message. Translate them with `statusLabel`. */
export const alertStatusLabels = {
  error: 'Error',
  warning: 'Warning',
  success: 'Success',
  information: 'Information',
  feature: 'New',
} as const

/** Fixed status icons from the Figma component. Only `feature` accepts another icon. */
export const alertStatusIcons = {
  error: 'error-warning-fill',
  warning: 'alert-fill',
  success: 'select-box-circle-fill',
  information: 'information-fill',
  feature: 'magic-fill',
} as const
