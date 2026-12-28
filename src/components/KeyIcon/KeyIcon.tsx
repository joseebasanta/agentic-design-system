import type { ComponentPropsWithRef, ReactNode } from 'react'
import { Icon } from '../../icons'
import { cx, devWarn } from '../../internal/devWarn'
import { keyIconDefaults, paymentIcons } from './KeyIcon.defaults'
import {
  getKeyIconIssues, getPaymentIconIssues, keyIconColors, keyIconSizes, keyIconVisualStyles, paymentCategories, supported,
} from './KeyIcon.contract'
import './KeyIcon.css'

export type KeyIconColor = 'gray' | 'blue' | 'orange' | 'red' | 'green' | 'yellow' | 'purple' | 'pink' | 'sky'
/** Width and height in pixels. The icon inside is 32, 28, 24, 20 and 20. */
export type KeyIconSize = 64 | 56 | 48 | 40 | 32
export type KeyIconVisualStyle = 'stroke' | 'lighter'
export type PaymentCategory = 'water' | 'gas' | 'electricity' | 'donation' | 'internet' | 'phone' | 'rent' | 'tax'

type CircleProps = Omit<ComponentPropsWithRef<'span'>, 'children' | 'color' | 'role' | 'onClick'>

export interface KeyIconProps extends CircleProps {
  /** An `Icon`: `<Icon name="lock-line" />`. The circle sets its size. */
  icon: ReactNode
  /**
   * Width and height in pixels: 40 next to a title and a line of text, 32 in a table, 64 above the
   * title of a page.
   * @default 40
   */
  size?: KeyIconSize
  /**
   * It has no meaning, so give each thing the same color everywhere.
   * @default 'gray'
   */
  color?: KeyIconColor
  /**
   * `stroke` is a white circle with a border. `lighter` is a soft color, to tell things apart in a list.
   * @default 'stroke'
   */
  visualStyle?: KeyIconVisualStyle
  /** Only when no text next to it says the same. Without it, screen readers skip the icon. */
  'aria-label'?: string
}

export interface PaymentIconProps extends CircleProps {
  /** What the payment is for. It sets the icon and the color. */
  category: PaymentCategory
  /** Only when no text next to it says the same. Without it, screen readers skip the icon. */
  'aria-label'?: string
}

/**
 * An icon in a circle, next to a title: a section of settings, a kind of transaction, a way to get
 * in touch. It is a picture, not a button: use IconButton for an action.
 * @example
 * ```tsx
 * import { Icon, KeyIcon } from '@joseebasanta/agentic-design-system'
 *
 * <KeyIcon icon={<Icon name="lock-line" />} />
 * <KeyIcon icon={<Icon name="bank-line" />} visualStyle="lighter" color="purple" size={32} />
 * ```
 */
export function KeyIcon(props: KeyIconProps) {
  const {
    icon, size = keyIconDefaults.size, color = keyIconDefaults.color, visualStyle = keyIconDefaults.visualStyle,
    className, 'aria-label': label, ...attributes
  } = props
  devWarn('KeyIcon', getKeyIconIssues(props))
  return (
    <span aria-hidden={label ? undefined : true} {...attributes} role={label ? 'img' : undefined} aria-label={label}
      className={cx(
        'ads-key-icon',
        `ads-key-icon--${supported(size, keyIconSizes, keyIconDefaults.size)}`,
        `ads-key-icon--${supported(visualStyle, keyIconVisualStyles, keyIconDefaults.visualStyle)}`,
        `ads-key-icon--${supported(color, keyIconColors, keyIconDefaults.color)}`,
        className,
      )}>
      {icon}
    </span>
  )
}

/**
 * The icon of a bill or payment: water, rent, internet. Each one always has the same icon and color.
 * Use KeyIcon for anything else.
 * @example
 * ```tsx
 * import { PaymentIcon } from '@joseebasanta/agentic-design-system'
 *
 * <PaymentIcon category="water" /> Water bill
 * ```
 */
export function PaymentIcon(props: PaymentIconProps) {
  const { category, ...attributes } = props
  devWarn('PaymentIcon', getPaymentIconIssues(props))
  const { icon, color } = paymentIcons[supported(category, paymentCategories, undefined) ?? 'other']
  return <KeyIcon {...attributes} icon={<Icon name={icon} size={20} />} color={color} visualStyle="lighter" size={40} />
}
