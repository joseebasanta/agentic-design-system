import type { IconName } from '../../icons'
import type { KeyIconColor, PaymentCategory } from './KeyIcon'

/** Runtime defaults shared with the Storybook Default column. */
export const keyIconDefaults = {
  size: 40,
  color: 'gray',
  visualStyle: 'stroke',
} as const

/** Fixed per category, as in Figma. `other` is for untyped code with an unknown category. */
export const paymentIcons: Record<PaymentCategory | 'other', { icon: IconName; color: KeyIconColor }> = {
  water: { icon: 'drop-fill', color: 'sky' },
  gas: { icon: 'fire-fill', color: 'red' },
  electricity: { icon: 'lightbulb-flash-fill', color: 'yellow' },
  donation: { icon: 'hand-heart-fill', color: 'pink' },
  internet: { icon: 'wifi-fill', color: 'blue' },
  phone: { icon: 'cellphone-fill', color: 'orange' },
  rent: { icon: 'home-smile-fill', color: 'green' },
  tax: { icon: 'file-list-fill', color: 'purple' },
  other: { icon: 'file-list-fill', color: 'gray' },
}
