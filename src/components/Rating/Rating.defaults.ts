/** Runtime defaults shared with the Storybook Default column. */
export const ratingDefaults = {
  symbol: 'star',
  orientation: 'horizontal',
} as const

export const ratingInputDefaults = {
  symbol: 'star',
  required: false,
  disabled: false,
} as const

export const ratingBarDefaults = {
  symbol: 'emoji',
  required: false,
  disabled: false,
} as const

/** From the worst to the best. */
export const ratingEmojis = ['😔', '😕', '😐', '🙂', '😄'] as const

/** Names of the options for screen readers, when there are no `optionLabels`. */
export const ratingOptionLabels = ['1 out of 5', '2 out of 5', '3 out of 5', '4 out of 5', '5 out of 5'] as const
export const ratingEmojiLabels = ['Very bad', 'Bad', 'Okay', 'Good', 'Very good'] as const
