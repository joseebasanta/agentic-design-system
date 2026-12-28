/** Runtime defaults shared with the Storybook Default column. */
export const notificationFeedDefaults = {
  inline: false,
  align: 'end',
} as const

export const notificationFeedTabDefaults = {
  dividerBefore: false,
} as const

export const notificationFeedListDefaults = {
  emptyMessage: 'No notifications yet.',
} as const

export const notificationFeedItemDefaults = {
  unread: false,
  unreadLabel: 'Unread',
} as const

export const notificationFeedFooterDefaults = {
  navigateLabel: 'Use {keys} to navigate',
  fullWidth: false,
} as const
