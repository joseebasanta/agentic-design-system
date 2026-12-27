/** Runtime defaults shared with the Storybook Default column. */
export const fileUploadDefaults = {
  multiple: false,
  disabled: false,
} as const

export const fileUploadCardDefaults = {
  retryLabel: 'Try again',
} as const

export const fileFormatIconDefaults = {
  size: 40,
} as const

export const imageUploadDefaults = {
  accept: 'image/png, image/jpeg',
  fallback: 'person',
  compact: false,
  loading: false,
  disabled: false,
  uploadLabel: 'Upload',
  changeLabel: 'Change',
  removeLabel: 'Remove',
} as const
