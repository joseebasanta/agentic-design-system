/** Runtime defaults shared with the Storybook Default column. */
export const toasterDefaults = {
  label: 'Notifications',
  dismissLabel: 'Dismiss',
  notificationPosition: 'bottom-end',
} as const

/** How long a message stays, in milliseconds. Errors and messages with actions stay until closed. */
export const messageDurations = {
  toast: 5000,
  notification: 8000,
} as const

/** The most toasts, and the most notifications, on screen at once. */
export const maxVisibleMessages = 3
