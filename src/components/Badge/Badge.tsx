import type { ComponentPropsWithRef, ReactNode } from 'react'
import { Icon } from '../../icons'
import { cx, devWarn } from '../../internal/devWarn'
import { badgeDefaults, statusBadgeDefaults, statusBadgeIcons } from './Badge.defaults'
import {
  badgeColors, badgeSizes, badgeVisualStyles, getBadgeIssues, getStatusBadgeIssues, isCount, statusBadgeStatuses,
  statusBadgeVisualStyles,
} from './Badge.contract'
import './Badge.tokens.css'
import './Badge.css'

/** Colors to tell badges apart. They have no meaning; for a state, use StatusBadge. */
export type BadgeColor = 'gray' | 'blue' | 'orange' | 'red' | 'green' | 'yellow' | 'purple' | 'sky' | 'pink' | 'teal'
/** Emphasis, from strong to quiet: filled, light, lighter. stroke has a border and no background. */
export type BadgeVisualStyle = 'filled' | 'light' | 'lighter' | 'stroke'
/** Height: medium 20 px, small 16 px in capitals. */
export type BadgeSize = 'medium' | 'small'
/** What state something is in. Each status has a fixed icon and color. */
export type StatusBadgeStatus = 'success' | 'warning' | 'pending' | 'error' | 'information' | 'disabled'
/** stroke has a border and gray text; lighter has a tinted background and colored text. */
export type StatusBadgeVisualStyle = 'stroke' | 'lighter'

interface BadgeBaseProps extends Omit<ComponentPropsWithRef<'span'>, 'color' | 'children'> {
  /**
   * One or two words, or a number. A short number such as `4` or `99+` gets a round shape
   * when there is no dot or icon.
   */
  children: ReactNode
  /**
   * Tells badges apart. The colors have no meaning, so the words must say everything.
   * @default 'gray'
   */
  color?: BadgeColor
  /**
   * `lighter` for most badges, `light` for a little more contrast, `filled` for the one that must
   * be noticed, such as unread messages, and `stroke` on a tinted surface.
   * @default 'lighter'
   */
  visualStyle?: BadgeVisualStyle
  /**
   * medium is 20 px high. small is 16 px, in capitals, for next to small text.
   * @default 'medium'
   */
  size?: BadgeSize
  /**
   * A small dot before the text.
   * @default false
   */
  dot?: boolean
  /** Decorative icon before the text: `<Icon name="time-fill" />`. The badge sets its size. */
  leadingIcon?: ReactNode
  /** Decorative icon after the text. It is not a button. */
  trailingIcon?: ReactNode
  /**
   * Gray outline and text. Use it when the thing the badge belongs to is unavailable.
   * @default false
   */
  disabled?: boolean
  /**
   * What screen readers say instead of the visible text. Add it to a number or an arrow that
   * means nothing alone: "4 unread messages".
   */
  'aria-label'?: string
}

/** At most one of the three. */
type OneMark =
  | Partial<Record<'leadingIcon' | 'trailingIcon', undefined>>
  | Partial<Record<'trailingIcon', undefined> & Record<'dot', false>>
  | Partial<Record<'leadingIcon', undefined> & Record<'dot', false>>

/** Use one of `dot`, `leadingIcon` and `trailingIcon`. */
export type BadgeProps = BadgeBaseProps & OneMark

export interface StatusBadgeProps extends Omit<ComponentPropsWithRef<'span'>, 'color' | 'children'> {
  /** The status in one or two words, such as "Paid". Always needed: the icon and color only repeat it. */
  children: ReactNode
  /**
   * `success` finished well, `warning` needs attention, `pending` is waiting or running, `error`
   * failed, `information` is a neutral fact, `disabled` is off, canceled or expired.
   */
  status: StatusBadgeStatus
  /**
   * `stroke` for tables and lists. `lighter` when one status should stand out, such as in a page header.
   * @default 'stroke'
   */
  visualStyle?: StatusBadgeVisualStyle
  /**
   * A dot instead of the icon. Quieter, but every status then has the same shape.
   * @default false
   */
  dot?: boolean
}

/** Untyped callers can pass anything: fall back instead of rendering an unstyled badge. */
function supported<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return allowed.find((option) => option === value) ?? fallback
}

/**
 * A small label or number next to something: "New", "Pro", 4 unread messages. It only gives
 * information, so it is never clicked.
 *
 * Use StatusBadge for the state of something, such as "Paid" or "Failed".
 * @example
 * ```tsx
 * import { Badge, Icon } from '@joseebasanta/agentic-design-system'
 *
 * <Badge color="blue">New</Badge>
 * <Badge color="red" visualStyle="filled" aria-label="4 unread messages">{4}</Badge>
 * <Badge color="green" visualStyle="light" leadingIcon={<Icon name="arrow-up-s-fill" />}>26</Badge>
 * ```
 */
export function Badge(props: BadgeProps) {
  const {
    children,
    color = badgeDefaults.color,
    visualStyle = badgeDefaults.visualStyle,
    size = badgeDefaults.size,
    dot = badgeDefaults.dot,
    disabled = badgeDefaults.disabled,
    leadingIcon,
    trailingIcon,
    className,
    'aria-label': label,
    ...attributes
  } = props
  devWarn('Badge', getBadgeIssues(props))
  const height = supported(size, badgeSizes, badgeDefaults.size)
  const leading = dot
    ? <span className="ads-badge__dot" aria-hidden="true" />
    : leadingIcon && <span className="ads-badge__icon" aria-hidden="true">{leadingIcon}</span>
  const trailing = !leading && trailingIcon && <span className="ads-badge__icon" aria-hidden="true">{trailingIcon}</span>

  return (
    <span {...attributes} className={cx(
      'ads-badge',
      height === 'small' ? 'ads-type-subheading-2xs' : 'ads-type-label-xs',
      `ads-badge--${supported(color, badgeColors, badgeDefaults.color)}`,
      `ads-badge--${supported(visualStyle, badgeVisualStyles, badgeDefaults.visualStyle)}`,
      `ads-badge--${height}`,
      dot && 'ads-badge--with-dot',
      !dot && Boolean(leading) && 'ads-badge--with-leading-icon',
      Boolean(trailing) && 'ads-badge--with-trailing-icon',
      !leading && !trailing && isCount(children) && 'ads-badge--count',
      disabled && 'ads-badge--disabled',
      className,
    )}>
      {leading}
      {/* A span has no role, so aria-label on it would be ignored. This is read as normal text. */}
      <span className="ads-badge__text" aria-hidden={label ? true : undefined}>{children}</span>
      {label && <span className="ads-badge__visually-hidden">{label}</span>}
      {trailing}
    </span>
  )
}

/**
 * The state of something, in words with an icon or a dot: "Paid", "In progress", "Failed".
 * Each status always has the same icon and color.
 *
 * Use Badge for a label without a state, and Alert for a message that explains something.
 * @example
 * ```tsx
 * import { StatusBadge } from '@joseebasanta/agentic-design-system'
 *
 * <StatusBadge status="success">Paid</StatusBadge>
 * <StatusBadge status="pending">In progress</StatusBadge>
 * ```
 */
export function StatusBadge(props: StatusBadgeProps) {
  const {
    children,
    status,
    visualStyle = statusBadgeDefaults.visualStyle,
    dot = statusBadgeDefaults.dot,
    className,
    // Untyped callers may pass Badge props. Removed, so they never reach the DOM.
    color: _color,
    icon: _icon,
    ...attributes
  } = props as StatusBadgeProps & { color?: string; icon?: unknown }
  devWarn('StatusBadge', getStatusBadgeIssues(props))
  const state = supported(status, statusBadgeStatuses, 'information')
  return (
    <span {...attributes} className={cx(
      'ads-type-label-xs ads-status-badge',
      `ads-status-badge--${state}`,
      `ads-status-badge--${supported(visualStyle, statusBadgeVisualStyles, statusBadgeDefaults.visualStyle)}`,
      dot && 'ads-status-badge--with-dot',
      className,
    )}>
      {dot
        ? <span className="ads-status-badge__dot" aria-hidden="true" />
        : <Icon name={statusBadgeIcons[state]} size={16} className="ads-status-badge__icon" />}
      <span className="ads-status-badge__text">{children}</span>
    </span>
  )
}
