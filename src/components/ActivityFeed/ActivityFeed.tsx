import { Children } from 'react'
import type { ComponentPropsWithRef, MouseEvent, ReactNode } from 'react'
import { cx, devWarn } from '../../internal/devWarn'
import { Icon } from '../../icons'
import type { IconName } from '../../icons'
import { activityFeedItemDefaults, defaultDownloadLabel } from './ActivityFeed.defaults'
import {
  activityFeedItemStatuses, activityFeedStatuses, getActivityFeedCommentIssues, getActivityFeedFileIssues,
  getActivityFeedFilterIssues, getActivityFeedIssues, getActivityFeedItemIssues, getActivityFeedStatusIssues,
} from './ActivityFeed.contract'
import './ActivityFeed.css'

/** Color of the icon at the start of a row. */
export type ActivityFeedItemStatus = 'neutral' | 'information' | 'success' | 'warning' | 'error' | 'feature'
/** Result shown by ActivityFeedStatus. */
export type ActivityFeedStatusValue = 'success' | 'warning' | 'pending' | 'error'

export interface ActivityFeedProps extends Omit<ComponentPropsWithRef<'ol'>, 'children' | 'role'> {
  /** `ActivityFeedItem` rows, in time order. The list draws the line that joins them. */
  children: ReactNode
}

export interface ActivityFeedItemProps extends Omit<ComponentPropsWithRef<'li'>, 'title' | 'children'> {
  /**
   * One sentence that says who did what. Put names in `<strong>`:
   * `<><strong>Wei Chen</strong> uploaded <strong>Q2 report</strong></>`. To link one of them, use
   * `<LinkButton appearance="strong" underline="interaction" href="…">` in place of `<strong>`.
   */
  title: ReactNode
  /** When it happened, as people read it: "4 min ago" or "21 Mar 2026, 3:12". Your code writes and updates it. */
  time: string
  /** The same moment for computers, in ISO 8601: "2026-03-21T03:12Z". */
  dateTime?: string
  /**
   * The person who did it: `<Avatar size={32} name="Wei Chen" />`, or one or two initials
   * (`avatar="WC"`). Decorative, because the title names them. Use `icon` when it was not a person.
   */
  avatar?: ReactNode
  /** For a system, team or agent: `<Icon name="robot-2-line" />`. Decorative; the row sets its size. */
  icon?: ReactNode
  /**
   * Color of `icon`. Say the same thing in the title, because color alone is not enough.
   * @default 'neutral'
   */
  status?: ActivityFeedItemStatus
  /** Control at the end of the row, usually one `<CompactButton size="medium" fullRadius icon={<Icon name="more-2-line" />} aria-label="…" />`. */
  actions?: ReactNode
  /** Details under the title: any mix of `ActivityFeedFile`, `ActivityFeedComment` and `ActivityFeedStatus`. */
  children?: ReactNode
}

export interface ActivityFeedFileProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'onClick'> {
  /** File name with its extension, such as "apex-report.pdf". */
  children: string
  /** File size, or another short detail: "4 MB". */
  sublabel?: string
  /** Address of the file. Adds a download link. */
  href?: string
  /** Downloads the file from code. Adds a download button. Without `href` or `onClick` there is none. */
  onClick?: (event: MouseEvent<HTMLElement>) => void
  /** Full name of the download control, for screen readers and translation. Without it: "Download" and the file name. */
  downloadLabel?: string
}

export interface ActivityFeedCommentProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** What the person wrote. */
  children: ReactNode
  /** Usually one `<LinkButton underline="interaction" onClick={…}>Reply</LinkButton>`. */
  actions?: ReactNode
}

export interface ActivityFeedStatusProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** The result in words: "12 tasks completed", "2 tasks failed". It must make sense without the icon. */
  children: string
  /** Icon and color: `success`, `warning`, `pending` or `error`. */
  status: ActivityFeedStatusValue
}

export interface ActivityFeedFilterProps extends Omit<ComponentPropsWithRef<'button'>, 'children' | 'type' | 'disabled'> {
  /** What it shows: "Files". Add the count when it helps: "Files (3)". */
  children: string
  /** Whether this filter is on. The look follows it, and screen readers announce it. */
  'aria-pressed': boolean
  /** Turns the filter on. Your code decides whether the others turn off. */
  onClick: (event: MouseEvent<HTMLButtonElement>) => void
  /** Decorative icon before the label: `<Icon name="file-list-2-line" />`. The filter sets its size. */
  leadingIcon?: ReactNode
}

/**
 * A list of things that happened, in time order: who did what, and when. Use it for project
 * activity, the history of a record, or the steps an agent took.
 *
 * Write a heading above it. Use Alert for something people must act on now.
 * @example
 * ```tsx
 * import { ActivityFeed, ActivityFeedFile, ActivityFeedItem } from '@joseebasanta/agentic-design-system'
 *
 * <ActivityFeed>
 *   <ActivityFeedItem
 *     avatar="WC"
 *     title={<><strong>Wei Chen</strong> uploaded <strong>Q2 financial report</strong></>}
 *     time="4 min ago"
 *     dateTime="2026-03-21T03:12Z"
 *   >
 *     <ActivityFeedFile sublabel="4 MB" href="/files/apex-report.pdf">apex-report.pdf</ActivityFeedFile>
 *   </ActivityFeedItem>
 * </ActivityFeed>
 * ```
 */
export function ActivityFeed({ children, className, ...attributes }: ActivityFeedProps) {
  devWarn('ActivityFeed', getActivityFeedIssues(Children.toArray(children).length))
  // Safari drops list semantics from lists without markers, unless the role is explicit.
  return <ol {...attributes} role="list" className={cx('ads-activity-feed', className)}>{children}</ol>
}

/**
 * One thing that happened: an avatar or icon, a sentence, a time, and details below when there are any.
 * @example
 * ```tsx
 * import { ActivityFeed, ActivityFeedItem, Icon } from '@joseebasanta/agentic-design-system'
 *
 * <ActivityFeed>
 *   <ActivityFeedItem
 *     icon={<Icon name="error-warning-line" />}
 *     status="error"
 *     title={<><strong>Risk System</strong> detected unusual activity in Account #8842</>}
 *     time="2 days ago"
 *   />
 * </ActivityFeed>
 * ```
 */
export function ActivityFeedItem(props: ActivityFeedItemProps) {
  const {
    title, time, dateTime, avatar, icon,
    status = activityFeedItemDefaults.status,
    actions, children, className,
    ...attributes
  } = props
  devWarn('ActivityFeedItem', getActivityFeedItemIssues(props))
  // Untyped callers can pass anything: fall back to the default.
  const tone = activityFeedItemStatuses.find((option) => option === status) ?? activityFeedItemDefaults.status
  const details = Children.toArray(children)
  const showsIcon = !avatar && Boolean(icon)

  return (
    <li {...attributes} className={cx(
      'ads-activity-feed-item',
      details.length === 0 && 'ads-activity-feed-item--title-only',
      className,
    )}>
      <span aria-hidden="true" className={cx(
        'ads-type-label-sm ads-activity-feed-item__marker',
        showsIcon && `ads-activity-feed-item__marker--icon ads-activity-feed-item__marker--${tone}`,
      )}>
        {avatar || icon}
      </span>
      <div className="ads-activity-feed-item__content">
        <div className="ads-type-paragraph-sm ads-activity-feed-item__title">
          {title}{' '}
          <span className="ads-activity-feed-item__dot" aria-hidden="true" />{' '}
          <time className="ads-activity-feed-item__time" dateTime={dateTime}>{time}</time>
        </div>
        {details.length > 0 && <div className="ads-activity-feed-item__details">{children}</div>}
      </div>
      {Boolean(actions) && <div className="ads-activity-feed-item__actions">{actions}</div>}
    </li>
  )
}

/**
 * A file in an activity: its name, its size and a way to download it.
 * @example
 * ```tsx
 * import { ActivityFeedFile } from '@joseebasanta/agentic-design-system'
 *
 * <ActivityFeedFile sublabel="4 MB" href="/files/apex-report.pdf">apex-report.pdf</ActivityFeedFile>
 * ```
 */
export function ActivityFeedFile(props: ActivityFeedFileProps) {
  const { children, sublabel, href, onClick, downloadLabel, className, ...attributes } = props
  devWarn('ActivityFeedFile', getActivityFeedFileIssues(props))
  const control = {
    className: 'ads-activity-feed-file__download',
    'aria-label': downloadLabel ?? defaultDownloadLabel(children),
    onClick,
    children: <Icon name="download-2-line" />,
  }

  return (
    <div {...attributes} className={cx('ads-activity-feed-file', className)}>
      <span className="ads-activity-feed-file__name">
        <Icon name="attachment-2" size={20} className="ads-activity-feed-file__icon" />
        <span className="ads-type-label-sm ads-activity-feed-file__text">
          {children}
          {sublabel && <>{' '}<span className="ads-type-paragraph-sm ads-activity-feed-file__sublabel">({sublabel})</span></>}
        </span>
      </span>
      {/* A plain anchor, not the AdsProvider link: a router cannot open a file. */}
      {href !== undefined ? <a {...control} href={href} download /> : onClick && <button {...control} type="button" />}
    </div>
  )
}

/**
 * What someone wrote, shown inside an activity. Long comments wrap, with the actions below them.
 * @example
 * ```tsx
 * import { ActivityFeedComment, LinkButton } from '@joseebasanta/agentic-design-system'
 *
 * <ActivityFeedComment actions={<LinkButton underline="interaction" onClick={reply}>Reply</LinkButton>}>
 *   How are you qualifying enterprise leads?
 * </ActivityFeedComment>
 * ```
 */
export function ActivityFeedComment(props: ActivityFeedCommentProps) {
  const { children, actions, className, ...attributes } = props
  devWarn('ActivityFeedComment', getActivityFeedCommentIssues(props))
  return (
    <div {...attributes} className={cx('ads-activity-feed-comment', className)}>
      <Icon name="chat-1-line" size={20} className="ads-activity-feed-comment__icon" />
      <div className="ads-activity-feed-comment__content">
        <div className="ads-type-label-sm ads-activity-feed-comment__text">{children}</div>
        {Boolean(actions) && <div className="ads-activity-feed-comment__actions">{actions}</div>}
      </div>
    </div>
  )
}

const statusIcons: Record<ActivityFeedStatusValue, IconName> = {
  success: 'select-box-circle-fill',
  warning: 'alert-fill',
  pending: 'time-fill',
  error: 'error-warning-fill',
}

/**
 * The result of an activity, such as "12 tasks completed". The words carry the meaning; the icon repeats it.
 * @example
 * ```tsx
 * import { ActivityFeedStatus } from '@joseebasanta/agentic-design-system'
 *
 * <ActivityFeedStatus status="success">12 tasks completed</ActivityFeedStatus>
 * ```
 */
export function ActivityFeedStatus(props: ActivityFeedStatusProps) {
  const { children, status, className, ...attributes } = props
  devWarn('ActivityFeedStatus', getActivityFeedStatusIssues(props))
  const tone = activityFeedStatuses.find((option) => option === status) ?? 'pending'
  return (
    <div {...attributes} className={cx('ads-type-label-sm ads-activity-feed-status', className)}>
      <Icon name={statusIcons[tone]} size={20} className={`ads-activity-feed-status__icon ads-activity-feed-status__icon--${tone}`} />
      <span className="ads-activity-feed-status__text">{children}</span>
    </div>
  )
}

/**
 * A button above the feed that shows one kind of activity. Put the filters in a named group, with
 * "All" first, and keep one of them on.
 * @example
 * ```tsx
 * import { ActivityFeedFilter, Icon } from '@joseebasanta/agentic-design-system'
 *
 * <div role="group" aria-label="Filter activity" style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--ads-spacing-10)' }}>
 *   <ActivityFeedFilter aria-pressed={kind === 'all'} onClick={() => setKind('all')}>All activity</ActivityFeedFilter>
 *   <ActivityFeedFilter aria-pressed={kind === 'file'} onClick={() => setKind('file')} leadingIcon={<Icon name="file-list-2-line" />}>
 *     Files
 *   </ActivityFeedFilter>
 * </div>
 * ```
 */
export function ActivityFeedFilter(props: ActivityFeedFilterProps) {
  const { children, leadingIcon, className, ...attributes } = props
  devWarn('ActivityFeedFilter', getActivityFeedFilterIssues(props))
  return (
    <button {...attributes} type="button" className={cx('ads-type-label-sm ads-activity-feed-filter', className)}>
      {Boolean(leadingIcon) && <span className="ads-activity-feed-filter__icon" aria-hidden="true">{leadingIcon}</span>}
      <span className="ads-activity-feed-filter__label">{children}</span>
    </button>
  )
}
