import type { ComponentPropsWithRef, ReactNode } from 'react'
import { Icon } from '../../icons'
import type { IconName } from '../../icons'
import { cx, devWarn } from '../../internal/devWarn'
import { alertDefaults, alertStatusIcons, alertStatusLabels } from './Alert.defaults'
import { getAlertIssues } from './Alert.contract'
import './Alert.css'

/** What the message means. Each status has a fixed icon; only feature can change it. */
export type AlertStatus = 'error' | 'warning' | 'success' | 'information' | 'feature'
/** Emphasis: lighter (tinted, default), light (stronger tint), stroke (white card with shadow), filled (solid). */
export type AlertVisualStyle = 'lighter' | 'light' | 'stroke' | 'filled'
/** x-small 32 and small 36 px are one line; large stacks a title, message and actions. */
export type AlertSize = 'x-small' | 'small' | 'large'

export interface AlertProps extends Omit<ComponentPropsWithRef<'div'>, 'title' | 'children' | 'role'> {
  /** The message, such as "Incorrect password. Try again or reset it." Keep it short in x-small and small. */
  children?: ReactNode
  /** Optional bold title. Large shows it on its own line above the message; smaller sizes show it inline before the message. */
  title?: string
  /**
   * What the message means. The status is announced through the icon's name.
   * @default 'information'
   */
  status?: AlertStatus
  /**
   * lighter and light sit inside content; stroke floats on top (notifications);
   * filled is the highest emphasis. Filled uses darker shades than Figma so white
   * text reaches 4.5:1 (see DECISIONS.md).
   * @default 'lighter'
   */
  visualStyle?: AlertVisualStyle
  /**
   * x-small (32 px, 12/16 text, 16 px icons), small (36 px, 14/20 text, 20 px icons)
   * or large (title, message and actions stacked).
   * @default 'small'
   */
  size?: AlertSize
  /** Optional follow-up actions, usually one or two `LinkButton`s. They take the alert's text color. */
  actions?: ReactNode
  /** Shows a close button that calls this. You remove the alert; the component keeps no state. */
  onDismiss?: () => void
  /**
   * Accessible name of the close button. Translate it.
   * @default 'Dismiss'
   */
  dismissLabel?: string
  /** Feature status only: another icon name, such as "flashlight-fill". */
  icon?: IconName
  /**
   * Hides the status icon. The status is still announced to assistive technology.
   * @default false
   */
  hideIcon?: boolean
  /** Accessible status name read before the message. Defaults to Error, Warning, Success, Information or New. */
  statusLabel?: string
  /**
   * Announce the alert when it appears: role="alert" for error and warning,
   * role="status" for the others. Leave false for an alert present at page load.
   * Render the element first and change its content, or mount it with the message,
   * so screen readers pick it up.
   * @default false
   */
  announce?: boolean
}

/**
 * An inline message about the current context: an error after a failed sign-in,
 * a warning before a risky step, a success after saving, or news about a feature.
 * It stays until the person acts or dismisses it.
 * @example
 * ```tsx
 * import { Alert, LinkButton } from '@joseebasanta/agentic-design-system'
 *
 * <Alert status="error" announce>Incorrect email or password.</Alert>
 * <Alert status="warning" size="large" title="Your trial ends in 3 days"
 *   actions={<LinkButton href="/billing">Upgrade</LinkButton>}
 *   onDismiss={() => setShowTrial(false)}>
 *   Upgrade to keep your projects and history.
 * </Alert>
 * ```
 */
export function Alert(props: AlertProps) {
  const {
    children,
    title,
    status = alertDefaults.status,
    visualStyle = alertDefaults.visualStyle,
    size = alertDefaults.size,
    actions,
    onDismiss,
    dismissLabel = alertDefaults.dismissLabel,
    icon,
    hideIcon = alertDefaults.hideIcon,
    statusLabel = alertStatusLabels[status],
    announce = alertDefaults.announce,
    className,
    ...attributes
  } = props
  devWarn('Alert', getAlertIssues(props))

  const iconName = status === 'feature' && icon ? icon : alertStatusIcons[status]
  const iconSize = size === 'x-small' ? 16 : 20
  const role = announce ? (status === 'error' || status === 'warning' ? 'alert' : 'status') : undefined
  const textClass = size === 'x-small' ? 'ads-type-paragraph-xs' : 'ads-type-paragraph-sm'
  const titleClass = size === 'x-small' ? 'ads-type-label-xs' : 'ads-type-label-sm'

  const statusName = hideIcon
    ? <span className="ads-alert__visually-hidden">{statusLabel}: </span>
    : <Icon name={iconName} size={iconSize} label={statusLabel} className="ads-alert__icon" />

  const dismiss = onDismiss && (
    <button type="button" className="ads-alert__dismiss" aria-label={dismissLabel} onClick={onDismiss}>
      <Icon name="close-line" size={iconSize} />
    </button>
  )

  return (
    <div {...attributes} role={role} className={cx(
      'ads-alert',
      `ads-alert--${status}`,
      `ads-alert--${visualStyle}`,
      `ads-alert--${size}`,
      className,
    )}>
      {statusName}
      {size === 'large' ? (
        <div className="ads-alert__content">
          <div className="ads-alert__text">
            {title && <p className={cx(titleClass, 'ads-alert__title')}>{title}</p>}
            {children != null && <div className={cx(textClass, 'ads-alert__description')}>{children}</div>}
          </div>
          {actions != null && <div className="ads-alert__actions">{actions}</div>}
        </div>
      ) : <>
        <div className={cx(textClass, 'ads-alert__message')}>
          {title && <strong className={cx(titleClass, 'ads-alert__title')}>{title} </strong>}
          {children}
        </div>
        {actions != null && <div className="ads-alert__actions">{actions}</div>}
      </>}
      {dismiss}
    </div>
  )
}
