import type { IconName } from '../../icons'
import type { StatusBadgeStatus } from './Badge'

/** Runtime defaults shared with the Storybook Default column. */
export const badgeDefaults = {
  color: 'gray',
  visualStyle: 'lighter',
  size: 'medium',
  dot: false,
  disabled: false,
} as const

/** Runtime defaults shared with the Storybook Default column. */
export const statusBadgeDefaults = {
  visualStyle: 'stroke',
  dot: false,
} as const

/** Fixed per status, and the same icons ActivityFeedStatus uses. */
export const statusBadgeIcons: Record<StatusBadgeStatus, IconName> = {
  success: 'select-box-circle-fill',
  warning: 'alert-fill',
  pending: 'time-fill',
  error: 'error-warning-fill',
  information: 'information-fill',
  disabled: 'forbid-fill',
}
