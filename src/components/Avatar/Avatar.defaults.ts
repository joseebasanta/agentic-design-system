/** Runtime defaults shared with the Storybook Default column. */
export const avatarDefaults = {
  size: 40,
  color: 'gray',
  fallback: 'initials',
} as const

const moreLabel = (count: number) => `${count} more`

export const avatarGroupDefaults = {
  size: 40,
  max: 4,
  moreLabel,
} as const

export const compactAvatarGroupDefaults = {
  size: 24,
  max: 3,
  visualStyle: 'raised',
  moreLabel,
} as const
