import { Children, createContext, use, useEffect, useId, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ComponentPropsWithRef, FocusEvent, HTMLAttributes, KeyboardEvent, MouseEvent, ReactNode, Ref, RefObject } from 'react'
import { Icon } from '../../icons'
import { cx, devWarn } from '../../internal/devWarn'
import { ModalDialog, useModalDialog } from '../../internal/ModalDialog'
import { placeNextTo } from '../../internal/placeNextTo'
import { useLinkComponent } from '../../provider/AdsProvider'
import {
  notificationFeedDefaults, notificationFeedFooterDefaults, notificationFeedItemDefaults, notificationFeedListDefaults,
  notificationFeedTabDefaults,
} from './NotificationFeed.defaults'
import {
  getNotificationFeedFileIssues, getNotificationFeedFooterIssues, getNotificationFeedHeaderIssues, getNotificationFeedIssues,
  getNotificationFeedItemIssues, getNotificationFeedMessageIssues, getNotificationFeedNameIssues, getNotificationFeedTabIssues,
  getNotificationFeedTabsIssues, getNotificationFeedTabValueIssues,
} from './NotificationFeed.contract'
import './NotificationFeed.css'

export type NotificationFeedAlign = 'start' | 'end'

interface NotificationFeedBaseProps extends Omit<HTMLAttributes<HTMLElement>, 'children' | 'role'> {
  /** `NotificationFeedHeader`, `NotificationFeedTabs` if you want them, `NotificationFeedList` and `NotificationFeedFooter`. */
  children: ReactNode
  /** Name for screen readers. By default it is the title of the header. */
  'aria-label'?: string
  /** The `<dialog>`, or a `<section>` with `inline`. */
  ref?: Ref<HTMLElement>
}

interface NotificationFeedDialogProps {
  /**
   * Shows the feed inside the page instead of over the page.
   * @default false
   */
  inline?: false
  /** Whether it is open. */
  open: boolean
  /** Runs with `false` on Escape and on a click outside. */
  onOpenChange: (open: boolean) => void
  /**
   * The button it opens next to, as a ref. Give the button `aria-haspopup="dialog"`,
   * `aria-expanded={open}`, and a name that says the count: "Notifications, 2 unread".
   */
  anchor?: RefObject<HTMLElement | null>
  /**
   * Which side of the button the feed lines up with. It moves by itself when it does not fit.
   * @default 'end'
   */
  align?: NotificationFeedAlign
}

interface NotificationFeedInlineProps {
  /** Shows the feed inside the page instead of over the page. */
  inline: true
  open?: never
  onOpenChange?: never
  anchor?: never
  align?: never
}

export type NotificationFeedProps = NotificationFeedBaseProps & (NotificationFeedDialogProps | NotificationFeedInlineProps)

export interface NotificationFeedHeaderProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'title'> {
  /** "Notifications". It is also the name of the feed. */
  title: string
  /** What works on all of them: a `LinkButton` such as "Mark all as read", or a `CompactButton` for settings. */
  actions?: ReactNode
}

export interface NotificationFeedTabsProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'role'> {
  /** Two to four `NotificationFeedTab`s. */
  children: ReactNode
  /** The `value` of the tab that is on. */
  value: string
  /** Runs with the `value` of the tab people choose. Your code changes the rows in the list. */
  onValueChange: (value: string) => void
  /** One `CompactButton` at the end, such as a filter. */
  actions?: ReactNode
  /** Name of the tabs for screen readers. By default it is the title of the header. */
  'aria-label'?: string
}

export interface NotificationFeedTabProps extends Omit<ComponentPropsWithRef<'button'>, 'children' | 'type' | 'role' | 'value' | 'disabled'> {
  /** One word: "Inbox". */
  children: string
  /** Which tab it is, for your code: "inbox". */
  value: string
  /**
   * How many are new: `<Badge size="small" color="red" visualStyle="filled" aria-label="2 unread">2</Badge>`.
   * Leave it out at zero.
   */
  badge?: ReactNode
  /**
   * A line before the tab. Use it for a different kind of list at the end, such as "Archived".
   * @default false
   */
  dividerBefore?: boolean
}

export interface NotificationFeedListProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'role'> {
  /** `NotificationFeedItem`s, newest first. */
  children?: ReactNode
  /**
   * Shows when there are no rows. Say what is empty: "You're all caught up."
   * @default 'No notifications yet.'
   */
  emptyMessage?: ReactNode
}

export interface NotificationFeedItemProps extends Omit<ComponentPropsWithRef<'li'>, 'title' | 'children' | 'onClick'> {
  /**
   * What happened. Put the names of people and things in `<strong>`, as in the example.
   * A plain string shows in bold: "Campaign milestone".
   */
  title: ReactNode
  /** When it happened, as people read it: "8 min ago". Your code writes and updates it. */
  time: string
  /** The same moment for computers, in ISO 8601: "2026-03-21T03:12Z". */
  dateTime?: string
  /**
   * 40 px at the start: `<Avatar size={40} name="Wei Chen" />` for a person, or
   * `<KeyIcon icon={<Icon name="focus-2-line" />} />` for a system. Hidden from screen readers, so the
   * title must say who it is.
   */
  media: ReactNode
  /** Where it happened, or one more fact, after the time: "Horizon Shift". */
  description?: ReactNode
  /** A 16 px logo before the description: `<img src="…" alt="" />`. */
  descriptionMedia?: ReactNode
  /** Where the row goes. The whole row is the link, and buttons inside still work. */
  href?: string
  /** Runs when people press the row, also with `href`. A good place to mark it as read. */
  onClick?: (event: MouseEvent<HTMLElement>) => void
  /**
   * People have not seen it yet. It shows a red dot on the picture, and screen readers say "Unread".
   * @default false
   */
  unread?: boolean
  /**
   * What screen readers say before the title of an unread row. Set it to translate.
   * @default 'Unread'
   */
  unreadLabel?: string
  /**
   * One `CompactButton` with "⋮" that opens a `Dropdown`. It shows when the pointer or the keyboard is
   * on the row, and always on touch screens.
   */
  actions?: ReactNode
  /** What people need under the title: one or two x-small `Button`s, a `NotificationFeedFile` or a `NotificationFeedMessage`. */
  children?: ReactNode
}

export interface NotificationFeedFileProps extends Omit<HTMLAttributes<HTMLElement>, 'children' | 'onClick'> {
  /** File name with its extension: "report.csv". */
  children: string
  /** File size, or another short detail: "4 MB". */
  sublabel?: string
  /** Address of the file. The whole box is the link. */
  href?: string
  /** Opens the file from code. The whole box is a button. */
  onClick?: (event: MouseEvent<HTMLElement>) => void
  /** The `<a>`, `<button>` or `<span>`. */
  ref?: Ref<HTMLElement>
}

export interface NotificationFeedMessageProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** What the person wrote. Shorten a long message: the row goes to all of it. */
  children: ReactNode
}

export interface NotificationFeedFooterProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** One small `LinkButton` at the end, such as "Manage notifications". */
  children?: ReactNode
  /**
   * The hint at the start. `{keys}` is where the two arrows go. An empty text hides it, and so do touch screens.
   * @default 'Use {keys} to navigate'
   */
  navigateLabel?: string
  /**
   * One wide button or a centered link instead of the hint: "Archive all", "See all notifications".
   * @default false
   */
  fullWidth?: boolean
}

interface Feed {
  titleId: string
  listId: string
  tabId: (value: string) => string
  /** The tab that is on. Without tabs, the list is not a tab panel. */
  tab: string | undefined
  setTab: (tab: string | undefined) => void
}

const FeedContext = createContext<Feed | null>(null)
const TabsContext = createContext<{ value: string; show: (value: string) => void } | null>(null)
const ListContext = createContext(false)

/** Space to the button, and to the edge of the window. */
const placement = { gap: 8, edge: 16 }
/** With less room than this below the button, the feed covers the button instead of getting very low. */
const lowest = 320
const row = '.ads-notification-feed-item'

/** Shares ids between the parts. `ModalDialog` has a title id of its own, which names the dialog. */
function Parts({ id, inline, children }: { id: string; inline: boolean; children: ReactNode }) {
  const dialogTitle = useModalDialog()?.titleId
  const [tab, setTab] = useState<string>()
  const feed = useMemo<Feed>(() => ({
    titleId: (inline ? undefined : dialogTitle) ?? `${id}-title`,
    listId: `${id}-list`,
    tabId: (value) => `${id}-tab-${String(value).replace(/\s+/g, '-')}`,
    tab,
    setTab,
  }), [id, inline, dialogTitle, tab])
  return <FeedContext value={feed}>{children}</FeedContext>
}

/**
 * What happened while people were away: who did what, and what waits for an answer. It opens next to
 * a bell button, or shows in the page with `inline`.
 *
 * Use ActivityFeed for the history of one project or record, and `notify()` for news people should see now.
 * @example
 * ```tsx
 * import {
 *   Avatar, Icon, IconButton, LinkButton, NotificationFeed, NotificationFeedHeader, NotificationFeedItem, NotificationFeedList,
 * } from '@joseebasanta/agentic-design-system'
 *
 * <IconButton ref={button} icon={<Icon name="notification-3-line" />} aria-label="Notifications, 1 unread"
 *   aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)} />
 * <NotificationFeed anchor={button} open={open} onOpenChange={setOpen}>
 *   <NotificationFeedHeader title="Notifications" actions={<LinkButton underline="interaction" onClick={markAll}>Mark all as read</LinkButton>} />
 *   <NotificationFeedList>
 *     <NotificationFeedItem unread href="/projects/final" media={<Avatar size={40} name="Wei Chen" />}
 *       title={<><strong>Wei Chen</strong> joined <strong>Final presentation</strong></>} time="8 min ago" />
 *   </NotificationFeedList>
 * </NotificationFeed>
 * ```
 */
export function NotificationFeed(props: NotificationFeedProps) {
  const {
    children, inline = notificationFeedDefaults.inline, open = false, onOpenChange, anchor, align = notificationFeedDefaults.align,
    'aria-label': label, className, ref, onKeyDown, ...attributes
  } = props
  devWarn('NotificationFeed', getNotificationFeedIssues(props))
  const root = useRef<HTMLElement>(null)
  useImperativeHandle(ref, () => root.current!, [])
  const id = useId()

  useLayoutEffect(() => {
    const panel = root.current
    if (inline || !open || !panel) return
    const place = () => {
      const target = anchor?.current
      panel.toggleAttribute('data-anchored', target != null)
      if (!target) return
      const below = document.documentElement.clientHeight - target.getBoundingClientRect().bottom - placement.gap - placement.edge
      if (below >= lowest) panel.style.setProperty('--ads-notification-feed-room', `${below}px`)
      else panel.style.removeProperty('--ads-notification-feed-room')
      placeNextTo(panel, target, { ...placement, align: align === 'start' ? 'start' : 'end' })
    }
    place()
    const resized = new ResizeObserver(place)
    resized.observe(panel)
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      resized.disconnect()
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [inline, open, anchor, align])

  useEffect(() => {
    if (inline) devWarn('NotificationFeed', getNotificationFeedNameIssues({ named: Boolean(label?.trim() || document.getElementById(`${id}-title`)) }))
  }, [inline, label, id])

  const classes = cx('ads-notification-feed', inline && 'ads-notification-feed--inline', className)
  const content = <Parts id={id} inline={inline}>{children}</Parts>
  const pressKey = (event: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event)
    moveWithKeys(event)
  }

  if (inline) {
    return (
      <section {...attributes} ref={root} aria-label={label} aria-labelledby={label ? undefined : `${id}-title`} className={classes} onKeyDown={pressKey}>
        <div className="ads-notification-feed__panel">{content}</div>
      </section>
    )
  }
  return (
    <ModalDialog {...attributes} ref={root as Ref<HTMLDialogElement>} open={open} onOpenChange={(next) => onOpenChange?.(next)} dismissOnOutsideClick
      aria-label={label} className={classes} panelClassName="ads-notification-feed__panel" onKeyDown={pressKey}
      component="NotificationFeed" getContentIssues={getNotificationFeedNameIssues}>
      {content}
    </ModalDialog>
  )
}

/** The link or button of the row, or the row itself when it goes nowhere. */
const focusRow = (item: HTMLElement) => (item.querySelector<HTMLElement>(`${row}__link`) ?? item).focus()

/** The up and down arrows go to the next notification, from anywhere in the feed. */
function moveWithKeys(event: KeyboardEvent<HTMLElement>) {
  if ((event.key !== 'ArrowDown' && event.key !== 'ArrowUp') || event.defaultPrevented) return
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.nativeEvent.isComposing) return
  const feed = event.currentTarget
  const focused = event.target as HTMLElement
  // A field needs its own arrows, and so does a menu or a window that a row opened.
  const layer = focused.closest('[popover], dialog')
  if (focused.closest('input, textarea, select, [contenteditable]') || (layer && layer !== feed && feed.contains(layer))) return
  const items = [...feed.querySelectorAll<HTMLElement>(row)]
  const current = items.findIndex((item) => item.contains(focused))
  const down = event.key === 'ArrowDown'
  const next = current < 0 ? items.at(down ? 0 : -1) : items[current + (down ? 1 : -1)]
  if (!next) return
  event.preventDefault()
  focusRow(next)
}

/**
 * The top of a NotificationFeed: its title, and what works on all notifications.
 * @example
 * ```tsx
 * import { LinkButton, NotificationFeedHeader } from '@joseebasanta/agentic-design-system'
 *
 * <NotificationFeedHeader title="Notifications" actions={<LinkButton underline="interaction" onClick={markAll}>Mark all as read</LinkButton>} />
 * ```
 */
export function NotificationFeedHeader(props: NotificationFeedHeaderProps) {
  const { title, actions, className, ...attributes } = props
  const feed = use(FeedContext)
  devWarn('NotificationFeedHeader', getNotificationFeedHeaderIssues(props, feed !== null))
  return (
    <div {...attributes} className={cx('ads-notification-feed-header', className)}>
      <h2 id={feed?.titleId} className="ads-type-label-md ads-notification-feed-header__title">{title}</h2>
      {actions && <div className="ads-notification-feed-header__actions">{actions}</div>}
    </div>
  )
}

/**
 * Two to four lists in one feed, such as "All" and "Inbox". Your code shows the rows of the tab that is on.
 * @example
 * ```tsx
 * import { Badge, NotificationFeedTab, NotificationFeedTabs } from '@joseebasanta/agentic-design-system'
 *
 * <NotificationFeedTabs value={tab} onValueChange={setTab}>
 *   <NotificationFeedTab value="all">All</NotificationFeedTab>
 *   <NotificationFeedTab value="inbox" badge={<Badge size="small" color="red" visualStyle="filled" aria-label="2 unread">2</Badge>}>Inbox</NotificationFeedTab>
 * </NotificationFeedTabs>
 * ```
 */
export function NotificationFeedTabs(props: NotificationFeedTabsProps) {
  const { children, value, onValueChange, actions, 'aria-label': label, className, ...attributes } = props
  const feed = use(FeedContext)
  devWarn('NotificationFeedTabs', getNotificationFeedTabsIssues(props, feed !== null))
  const list = useRef<HTMLDivElement>(null)

  const setTab = feed?.setTab
  useLayoutEffect(() => {
    setTab?.(value)
    return () => setTab?.(undefined)
  }, [setTab, value])

  // On phones the tabs scroll, and the one that is on must be in view. Not scrollIntoView, because
  // that also moves the page.
  useLayoutEffect(() => {
    const tab = list.current?.querySelector('[aria-selected="true"]')
    if (!list.current || !tab) return
    const line = list.current.getBoundingClientRect()
    const box = tab.getBoundingClientRect()
    if (box.right > line.right) list.current.scrollBy({ left: box.right - line.right })
    else if (box.left < line.left) list.current.scrollBy({ left: box.left - line.left })
  }, [value])

  useEffect(() => {
    const values = [...list.current!.querySelectorAll<HTMLElement>('[role="tab"]')].map((tab) => tab.dataset.value ?? '')
    devWarn('NotificationFeedTabs', getNotificationFeedTabValueIssues(value, values))
  }, [value])

  const change = useRef(onValueChange)
  useLayoutEffect(() => { change.current = onValueChange })
  const tabs = useMemo(() => ({ value, show: (next: string) => change.current?.(next) }), [value])

  return (
    <div {...attributes} className={cx('ads-notification-feed-tabs', className)}>
      <div ref={list} role="tablist" aria-label={label} aria-labelledby={label ? undefined : feed?.titleId}
        className="ads-notification-feed-tabs__list" onKeyDown={moveBetweenTabs}>
        <TabsContext value={tabs}>{children}</TabsContext>
      </div>
      {actions && <div className="ads-notification-feed-tabs__actions">{actions}</div>}
    </div>
  )
}

/** The left and right arrows, Home and End go to another tab and show it. */
function moveBetweenTabs(event: KeyboardEvent<HTMLElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  const tabs = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')]
  const current = tabs.indexOf(event.target as HTMLElement)
  if (current < 0) return
  const rtl = getComputedStyle(event.currentTarget).direction === 'rtl'
  const next = { ArrowRight: current + (rtl ? -1 : 1), ArrowLeft: current + (rtl ? 1 : -1), Home: 0, End: -1 }[event.key]
  if (next === undefined) return
  event.preventDefault()
  const tab = tabs.at(next % tabs.length)!
  tab.focus({ preventScroll: true })
  tab.click()
}

/**
 * One tab of NotificationFeedTabs.
 * @example
 * ```tsx
 * import { NotificationFeedTab } from '@joseebasanta/agentic-design-system'
 *
 * <NotificationFeedTab value="archived" dividerBefore>Archived</NotificationFeedTab>
 * ```
 */
export function NotificationFeedTab(props: NotificationFeedTabProps) {
  const { children, value, badge, dividerBefore = notificationFeedTabDefaults.dividerBefore, onClick, className, ...attributes } = props
  const feed = use(FeedContext)
  const tabs = use(TabsContext)
  devWarn('NotificationFeedTab', getNotificationFeedTabIssues(props, tabs !== null))
  const selected = tabs?.value === value
  return (
    <button {...attributes} type="button" role="tab" id={feed?.tabId(value)} data-value={value}
      aria-selected={selected} aria-controls={feed?.listId} tabIndex={selected ? 0 : -1}
      className={cx('ads-type-label-sm ads-notification-feed-tab', dividerBefore && 'ads-notification-feed-tab--divider', className)}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented && !selected) tabs?.show(value)
      }}>
      {children}
      {badge}
    </button>
  )
}

/**
 * The rows of a NotificationFeed. It scrolls when they do not fit, and shows a message when there are none.
 * @example
 * ```tsx
 * import { NotificationFeedItem, NotificationFeedList } from '@joseebasanta/agentic-design-system'
 *
 * <NotificationFeedList emptyMessage="You're all caught up.">
 *   {items.map((item) => <NotificationFeedItem key={item.id} {...item} />)}
 * </NotificationFeedList>
 * ```
 */
export function NotificationFeedList(props: NotificationFeedListProps) {
  const { children, emptyMessage = notificationFeedListDefaults.emptyMessage, className, ref, onFocus, onBlur, ...attributes } = props
  const feed = use(FeedContext)
  const root = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => root.current!, [])
  const [scrolls, setScrolls] = useState(false)
  const focused = useRef<{ item: HTMLElement; index: number }>(null)
  const tab = feed?.tab

  // When the rows do not fit, the keyboard needs a place to scroll them from.
  useLayoutEffect(() => {
    const list = root.current!
    const observer = new ResizeObserver(() => setScrolls(list.scrollHeight > list.clientHeight + 1))
    observer.observe(list)
    observer.observe(list.firstElementChild!)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => { root.current!.scrollTop = 0 }, [tab])

  // Archive a row and the browser forgets where people were. Go on with the row that took its place.
  useLayoutEffect(() => {
    const last = focused.current
    if (!last || last.item.isConnected) return
    focused.current = null
    if (document.activeElement !== document.body) return
    const items = root.current!.querySelectorAll<HTMLElement>(row)
    const next = items[Math.min(last.index, items.length - 1)]
    if (next) focusRow(next)
    else root.current!.focus()
  })

  function remember(event: FocusEvent<HTMLDivElement>) {
    onFocus?.(event)
    const item = event.target.closest<HTMLElement>(row)
    focused.current = item && { item, index: [...event.currentTarget.querySelectorAll(row)].indexOf(item) }
  }

  function forget(event: FocusEvent<HTMLDivElement>) {
    onBlur?.(event)
    const last = focused.current
    // A row that is being removed also loses the focus. Only forget one that stays.
    setTimeout(() => { if (last?.item.isConnected && focused.current === last && !last.item.contains(document.activeElement)) focused.current = null })
  }

  const empty = Children.toArray(children).length === 0
  const role = tab !== undefined
    ? { role: 'tabpanel', id: feed?.listId, 'aria-labelledby': feed?.tabId(tab) }
    : scrolls && { role: 'region', 'aria-labelledby': attributes['aria-label'] ? undefined : feed?.titleId }

  return (
    <div {...attributes} {...role} ref={root} tabIndex={scrolls || (tab !== undefined && empty) ? 0 : -1}
      className={cx('ads-notification-feed-list', className)} onFocus={remember} onBlur={forget}>
      <div className="ads-notification-feed-list__content">
        {empty
          ? <p className="ads-type-paragraph-sm ads-notification-feed-list__empty">{emptyMessage}</p>
          // Safari drops list semantics from lists without markers, unless the role is explicit.
          : <ul role="list" className="ads-notification-feed-list__items"><ListContext value>{children}</ListContext></ul>}
      </div>
    </div>
  )
}

/**
 * One notification: a picture, what happened, when, and what people can do about it.
 * @example
 * ```tsx
 * import { Avatar, Button, NotificationFeedItem } from '@joseebasanta/agentic-design-system'
 *
 * <NotificationFeedItem unread media={<Avatar size={40} name="Sophia Williams" />}
 *   title={<><strong>Sophia Williams</strong> invites you to <strong>synergy.fig</strong></>}
 *   time="2 hours ago" description="Synergy HR">
 *   <Button size="x-small" appearance="neutral" visualStyle="stroke" onClick={deny}>Deny</Button>
 *   <Button size="x-small" onClick={approve}>Approve</Button>
 * </NotificationFeedItem>
 * ```
 */
export function NotificationFeedItem(props: NotificationFeedItemProps) {
  const {
    title, time, dateTime, media, description, descriptionMedia, href, onClick, unread = notificationFeedItemDefaults.unread,
    unreadLabel = notificationFeedItemDefaults.unreadLabel, actions, children, className, ...attributes
  } = props
  const LinkComponent = useLinkComponent()
  devWarn('NotificationFeedItem', getNotificationFeedItemIssues(props, use(ListContext)))
  const hasDescription = description != null && description !== false && description !== ''
  const text = (
    <>
      {unread && <span className="ads-notification-feed-item__visually-hidden">{unreadLabel}, </span>}
      {title}
    </>
  )
  const link = 'ads-notification-feed-item__link'

  return (
    <li {...attributes} tabIndex={-1} className={cx(
      'ads-notification-feed-item',
      Boolean(href !== undefined || onClick || actions) && 'ads-notification-feed-item--interactive',
      className,
    )}>
      <span aria-hidden="true" className="ads-notification-feed-item__media">
        {media}
        {unread && <span className="ads-notification-feed-item__unread" />}
      </span>
      <div className="ads-notification-feed-item__content">
        <div className={cx(
          typeof title === 'string' ? 'ads-type-label-sm' : 'ads-type-paragraph-sm',
          'ads-notification-feed-item__title',
        )}>
          {href !== undefined
            ? <LinkComponent href={href} onClick={onClick} className={link}>{text}</LinkComponent>
            : onClick ? <button type="button" onClick={onClick} className={link}>{text}</button> : text}
        </div>
        <div className="ads-type-paragraph-xs ads-notification-feed-item__meta">
          <time dateTime={dateTime} className="ads-notification-feed-item__time">{time}</time>{' '}
          {hasDescription && (
            <>
              <span aria-hidden="true" className="ads-notification-feed-item__dot" />{' '}
              <span className="ads-notification-feed-item__description">
                {descriptionMedia && <span aria-hidden="true" className="ads-notification-feed-item__logo">{descriptionMedia}</span>}
                {description}
              </span>
            </>
          )}
        </div>
        {Children.toArray(children).length > 0 && <div className="ads-notification-feed-item__details">{children}</div>}
      </div>
      {actions && <div className="ads-notification-feed-item__actions">{actions}</div>}
    </li>
  )
}

/**
 * The file a notification is about. With `href` or `onClick`, people open it from the row.
 * @example
 * ```tsx
 * import { NotificationFeedFile } from '@joseebasanta/agentic-design-system'
 *
 * <NotificationFeedFile sublabel="4 MB" href="/files/report.csv">report.csv</NotificationFeedFile>
 * ```
 */
export function NotificationFeedFile(props: NotificationFeedFileProps) {
  const { children, sublabel, href, onClick, className, ref, ...attributes } = props
  devWarn('NotificationFeedFile', getNotificationFeedFileIssues(props))
  const shared = { ...attributes, className: cx('ads-type-paragraph-sm ads-notification-feed-file', className) }
  const content = (
    <>
      <Icon name="attachment-2" size={20} className="ads-notification-feed-file__icon" />
      <span className="ads-notification-feed-file__text">{children}{sublabel && ` (${sublabel})`}</span>
    </>
  )
  // A plain anchor, not the AdsProvider link: a router cannot open a file.
  if (href !== undefined) return <a {...shared} ref={ref as Ref<HTMLAnchorElement>} href={href} onClick={onClick}>{content}</a>
  if (onClick) return <button {...shared} ref={ref as Ref<HTMLButtonElement>} type="button" onClick={onClick}>{content}</button>
  return <span {...shared} ref={ref as Ref<HTMLSpanElement>}>{content}</span>
}

/**
 * What someone wrote, inside a notification.
 * @example
 * ```tsx
 * import { NotificationFeedMessage } from '@joseebasanta/agentic-design-system'
 *
 * <NotificationFeedMessage>Fantastic! Let's dive right in 🚀</NotificationFeedMessage>
 * ```
 */
export function NotificationFeedMessage(props: NotificationFeedMessageProps) {
  const { children, className, ...attributes } = props
  devWarn('NotificationFeedMessage', getNotificationFeedMessageIssues(props))
  return <div {...attributes} className={cx('ads-type-paragraph-sm ads-notification-feed-message', className)}>{children}</div>
}

/**
 * The bottom of a NotificationFeed: which keys to press, and one link. Or one wide button.
 * @example
 * ```tsx
 * import { Icon, LinkButton, NotificationFeedFooter } from '@joseebasanta/agentic-design-system'
 *
 * <NotificationFeedFooter>
 *   <LinkButton size="small" appearance="neutral" underline="interaction" href="/settings/notifications" leadingIcon={<Icon name="settings-2-line" size={16} />}>
 *     Manage notifications
 *   </LinkButton>
 * </NotificationFeedFooter>
 * ```
 */
export function NotificationFeedFooter(props: NotificationFeedFooterProps) {
  const {
    children, navigateLabel = notificationFeedFooterDefaults.navigateLabel, fullWidth = notificationFeedFooterDefaults.fullWidth,
    className, ...attributes
  } = props
  devWarn('NotificationFeedFooter', getNotificationFeedFooterIssues(props, use(FeedContext) !== null))
  const [before, after = ''] = navigateLabel.split('{keys}')
  return (
    <div {...attributes} className={cx('ads-type-paragraph-xs ads-notification-feed-footer', fullWidth && 'ads-notification-feed-footer--full-width', className)}>
      {!fullWidth && navigateLabel && (
        // Screen readers have arrow keys of their own.
        <div aria-hidden="true" className="ads-notification-feed-footer__keys">
          {before?.trim() && <span>{before.trim()}</span>}
          <kbd className="ads-notification-feed-footer__key"><Icon name="arrow-up-line" size={16} /></kbd>
          <kbd className="ads-notification-feed-footer__key"><Icon name="arrow-down-line" size={16} /></kbd>
          {after.trim() && <span>{after.trim()}</span>}
        </div>
      )}
      {children && <div className="ads-notification-feed-footer__content">{children}</div>}
    </div>
  )
}
