import type { ComponentPropsWithRef, ReactNode } from 'react'
import { Icon } from '../../icons'
import type { IconName } from '../../icons'
import { cx, devWarn } from '../../internal/devWarn'
// Same meanings, icons and names as Alert, so a status always reads the same.
import { alertStatusIcons, alertStatusLabels } from '../Alert/Alert.defaults'
import { bannerDefaults } from './Banner.defaults'
import { getBannerIssues } from './Banner.contract'
import './Banner.css'

/** What the message means. Each status has a fixed icon; only feature can change it. */
export type BannerStatus = 'error' | 'warning' | 'success' | 'information' | 'feature'
/** Emphasis: filled (solid, default), light, lighter (tints) or stroke (page color with a line below). */
export type BannerVisualStyle = 'filled' | 'light' | 'lighter' | 'stroke'
/** center (default) or start (left in left-to-right languages). */
export type BannerAlign = 'center' | 'start'

export interface BannerProps extends Omit<ComponentPropsWithRef<'section'>, 'title' | 'children' | 'role'> {
  /** The message, in one short sentence: "Payments may take longer than usual." */
  children?: ReactNode
  /** Optional bold title before the message: "Planned maintenance". It also names the banner for screen readers. */
  title?: string
  /**
   * What the message means. Screen readers hear it through the icon's name.
   * @default 'information'
   */
  status?: BannerStatus
  /**
   * How much it stands out. filled is the strongest; lighter and stroke are quieter,
   * for news that can wait.
   * @default 'filled'
   */
  visualStyle?: BannerVisualStyle
  /**
   * Where the content sits. Use start when the page below is aligned to the left.
   * @default 'center'
   */
  align?: BannerAlign
  /**
   * For a banner with space around it, such as inside a page frame: rounds the corners,
   * and outlines all sides of stroke. Leave false when it touches the edges of the screen.
   * @default false
   */
  inset?: boolean
  /** One follow-up action, usually a `LinkButton`. It takes the banner's text color. */
  actions?: ReactNode
  /** Shows a close button that calls this. You remove the banner and remember it; the component keeps no state. */
  onDismiss?: () => void
  /**
   * Accessible name of the close button. Say what it closes, and translate it.
   * @default 'Dismiss'
   */
  dismissLabel?: string
  /** Feature status only: another icon name, such as "flashlight-fill". */
  icon?: IconName
  /**
   * Hides the status icon. Screen readers still hear the status.
   * @default false
   */
  hideIcon?: boolean
  /** Accessible status name read before the message. Defaults to Error, Warning, Success, Information or New. */
  statusLabel?: string
  /**
   * Read the banner aloud when it appears while someone is using the page: at once for error
   * and warning, at the next pause for the others. Leave false for a banner that is there when
   * the page loads.
   * @default false
   */
  announce?: boolean
}

/**
 * A message about the whole page or product, in a strip across the top: an outage, planned
 * maintenance, a lost connection or a new feature. For a message about one part of the page,
 * use Alert.
 * @example
 * ```tsx
 * import { Banner, LinkButton } from '@joseebasanta/agentic-design-system'
 *
 * <Banner status="error" title="Payments are not working"
 *   actions={<LinkButton href="/status">See status</LinkButton>}>
 *   No one was charged. We are fixing it.
 * </Banner>
 * <Banner status="feature" title="New: payroll insights" dismissLabel="Dismiss payroll insights news"
 *   onDismiss={() => setShowNews(false)} />
 * ```
 */
export function Banner(props: BannerProps) {
  const {
    children,
    title,
    status = bannerDefaults.status,
    visualStyle = bannerDefaults.visualStyle,
    align = bannerDefaults.align,
    inset = bannerDefaults.inset,
    actions,
    onDismiss,
    dismissLabel = bannerDefaults.dismissLabel,
    icon,
    hideIcon = bannerDefaults.hideIcon,
    statusLabel = alertStatusLabels[status],
    announce = bannerDefaults.announce,
    className,
    ...attributes
  } = props
  devWarn('Banner', getBannerIssues(props))

  const iconName = status === 'feature' && icon ? icon : alertStatusIcons[status]
  const role = announce ? (status === 'error' || status === 'warning' ? 'alert' : 'status') : undefined
  const hasMessage = children != null && children !== false && children !== ''

  return (
    <section aria-label={title || statusLabel} {...attributes} className={cx(
      'ads-banner',
      `ads-banner--${status}`,
      `ads-banner--${visualStyle}`,
      `ads-banner--${align}`,
      inset && 'ads-banner--inset',
      Boolean(onDismiss) && 'ads-banner--dismissible',
      className,
    )}>
      <div role={role} className="ads-banner__content">
        {hideIcon
          ? <span className="ads-banner__visually-hidden">{statusLabel}: </span>
          : <Icon name={iconName} size={20} label={statusLabel} className="ads-banner__icon" />}
        <div className="ads-banner__body">
          <div className="ads-type-paragraph-sm ads-banner__message">
            {title && <strong className="ads-type-label-sm ads-banner__title">{title}</strong>}
            {title && hasMessage && <> <span aria-hidden="true" className="ads-type-label-sm ads-banner__separator">∙</span> </>}
            {children}
          </div>
          {actions != null && <div className="ads-banner__actions">{actions}</div>}
        </div>
      </div>
      {onDismiss && (
        <button type="button" className="ads-banner__dismiss" aria-label={dismissLabel} onClick={onDismiss}>
          <Icon name="close-line" size={20} />
        </button>
      )}
    </section>
  )
}
