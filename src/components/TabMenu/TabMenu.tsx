import { createContext, use, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ComponentPropsWithRef, HTMLAttributes, KeyboardEvent, MouseEvent, ReactElement, ReactNode, Ref } from 'react'
import { Icon } from '../../icons'
import { cx, devWarn } from '../../internal/devWarn'
import { useLinkComponent } from '../../provider/AdsProvider'
import {
  getTabMenuIssues, getTabMenuItemIssues, getTabMenuValueIssues, getTabPanelIssues, getTabsIssues,
  tabMenuOrientations, tabMenuVisualStyles,
} from './TabMenu.contract'
import { tabMenuDefaults } from './TabMenu.defaults'
import './TabMenu.css'

/** In a row above the content, or as a list next to it. */
export type TabMenuOrientation = 'horizontal' | 'vertical'
/** `stroke` is a card, `ghost` has no box. */
export type TabMenuVisualStyle = 'stroke' | 'ghost'

export interface TabsProps {
  /** One `TabMenu`, and one `TabPanel` for each of its tabs. They can be anywhere inside. */
  children?: ReactNode
  /** The `value` of the tab that is on, when your code decides. Needs `onValueChange`. */
  value?: string
  /** The `value` of the tab that is on at first. Then the tabs work by themselves. */
  defaultValue?: string
  /** Runs with the `value` of the tab people choose. */
  onValueChange?: (value: string) => void
}

export interface TabMenuProps extends Omit<HTMLAttributes<HTMLElement>, 'children' | 'color' | 'role' | 'title'> {
  /** One `TabMenuItem` per tab, two to eight. */
  children?: ReactNode
  /**
   * `horizontal` above the content, `vertical` next to it, for more tabs or longer names.
   * @default 'horizontal'
   */
  orientation?: TabMenuOrientation
  /**
   * Only for a vertical menu. `stroke` is a card on the page, `ghost` has no box and fits inside a panel.
   * @default 'stroke'
   */
  visualStyle?: TabMenuVisualStyle
  /** A small title above a vertical menu. In a row, only screen readers say it. */
  title?: string
  /** What the tabs are for, such as "Settings". Screen readers say it. Not needed with a `title`. */
  'aria-label'?: string
  /** One `CompactButton` at the end of a row, such as one that opens filters. */
  actions?: ReactNode
  /** The `<nav>` around links, or the `<div>` inside Tabs. */
  ref?: Ref<HTMLElement>
}

export interface TabMenuItemProps extends Omit<HTMLAttributes<HTMLElement>, 'children' | 'color' | 'role' | 'aria-current'> {
  /** One or two words: "Profile". */
  children: string
  /** Inside Tabs: which tab it is. The same `value` goes on its `TabPanel`. */
  value?: string
  /** Without Tabs: the page it opens. */
  href?: string
  /** Without Tabs: `page` on the link to the page people are on. Many routers set it by themselves. */
  'aria-current'?: 'page'
  /** A picture for the name: `<Icon name="user-line" />`. Use one on every tab or on none. */
  leadingIcon?: ReactElement
  /**
   * How many are new: `<Badge size="small" color="red" visualStyle="filled" aria-label="2 unread">2</Badge>`.
   * Leave it out at zero.
   */
  badge?: ReactNode
  /** Runs before the tab changes. `event.preventDefault()` stops it. Tabs has `onValueChange` for the result. */
  onClick?: (event: MouseEvent<HTMLElement>) => void
  /** The `<a>`, or the `<button>` inside Tabs. */
  ref?: Ref<HTMLElement>
}

export interface TabPanelProps extends Omit<ComponentPropsWithRef<'div'>, 'role' | 'hidden'> {
  /** The `value` of its `TabMenuItem`. */
  value: string
  /** What the tab shows. It stays on the page while another tab is on, so people keep what they typed. */
  children?: ReactNode
}

interface TabsContextValue {
  value: string | undefined
  select: (value: string) => void
  id: (part: 'tab' | 'panel', value: string | undefined) => string
}

/** Set by Tabs. Null for a menu of links. */
const TabsContext = createContext<TabsContextValue | null>(null)
/** Set by TabMenu around its items. */
const MenuContext = createContext<{ vertical: boolean } | null>(null)

/**
 * Connects a TabMenu with its content, when that content is on the same page.
 * It adds no element, so the menu and the panels can be anywhere inside.
 *
 * Leave it out when each tab is a page of its own: then TabMenu is a list of links.
 * @example
 * ```tsx
 * import { TabMenu, TabMenuItem, TabPanel, Tabs } from '@joseebasanta/agentic-design-system'
 *
 * <Tabs defaultValue="meetings">
 *   <TabMenu aria-label="Schedule">
 *     <TabMenuItem value="meetings">Meetings</TabMenuItem>
 *     <TabMenuItem value="events">Events</TabMenuItem>
 *   </TabMenu>
 *   <TabPanel value="meetings">…</TabPanel>
 *   <TabPanel value="events">…</TabPanel>
 * </Tabs>
 * ```
 */
export function Tabs(props: TabsProps) {
  const { children, value: controlled, defaultValue, onValueChange } = props
  devWarn('Tabs', getTabsIssues(props))
  const [own, setOwn] = useState(defaultValue)
  const value = controlled ?? own
  const id = useId()

  const change = useRef(onValueChange)
  useLayoutEffect(() => { change.current = onValueChange })
  const context = useMemo<TabsContextValue>(() => ({
    value,
    select: (next) => {
      setOwn(next)
      change.current?.(next)
    },
    id: (part, item) => `${id}-${part}-${String(item).replace(/\s+/g, '-')}`,
  }), [value, id])

  return <TabsContext value={context}>{children}</TabsContext>
}

/**
 * A menu to go between a few views of the same subject, such as the parts of the settings.
 * Alone it holds links to pages. Inside Tabs it changes the content on the same page.
 *
 * Use ButtonGroup to filter or change how one list looks, and StepIndicator when the order matters.
 * @example
 * ```tsx
 * import { TabMenu, TabMenuItem } from '@joseebasanta/agentic-design-system'
 *
 * <TabMenu aria-label="Settings">
 *   <TabMenuItem href="/settings/general">General</TabMenuItem>
 *   <TabMenuItem href="/settings/profile" aria-current="page">Profile</TabMenuItem>
 *   <TabMenuItem href="/settings/team">Team</TabMenuItem>
 * </TabMenu>
 * ```
 */
export function TabMenu(props: TabMenuProps) {
  const {
    children,
    orientation = tabMenuDefaults.orientation,
    visualStyle = tabMenuDefaults.visualStyle,
    title,
    actions,
    'aria-label': label,
    'aria-labelledby': labelledBy,
    className,
    ref,
    ...attributes
  } = props
  devWarn('TabMenu', getTabMenuIssues(props))
  const tabs = use(TabsContext)
  const titleId = useId()
  const [list, setList] = useState<HTMLElement | null>(null)

  // Untyped callers can pass anything: fall back to the default.
  const vertical = orientation === tabMenuOrientations[1]
  const ghost = visualStyle === tabMenuVisualStyles[1]
  const showTitle = vertical && Boolean(title)
  const name = {
    'aria-label': label ?? (labelledBy || showTitle ? undefined : title),
    'aria-labelledby': labelledBy ?? (showTitle && label === undefined ? titleId : undefined),
  }

  // On small screens the row scrolls, and the tab that is on must be in view, with a bit of the next
  // one. After every render, because a router can change the link by itself. Not scrollIntoView,
  // because that also moves the page.
  const shown = useRef<Element>(null)
  useLayoutEffect(() => {
    const item = vertical ? null : list?.querySelector('[aria-selected="true"], [aria-current="page"]') ?? null
    if (item === shown.current) return
    shown.current = item
    if (!list || !item) return
    const space = 32
    const row = list.getBoundingClientRect()
    const box = item.getBoundingClientRect()
    if (box.right > row.right - space) list.scrollBy({ left: box.right - row.right + space })
    else if (box.left < row.left + space) list.scrollBy({ left: box.left - row.left - space })
  })

  const value = tabs?.value
  const panelId = tabs?.id('panel', value)
  useEffect(() => {
    if (!list || !panelId) return
    const values = Array.from(list.querySelectorAll<HTMLElement>('[role="tab"]'), (item) => item.dataset.value ?? '')
    devWarn('TabMenu', getTabMenuValueIssues(value, values, document.getElementById(panelId) !== null))
  }, [list, value, panelId])

  const menu = useMemo(() => ({ vertical }), [vertical])
  const items = <MenuContext value={menu}>{children}</MenuContext>
  const classes = cx('ads-tab-menu', vertical && 'ads-tab-menu--vertical', vertical && !ghost && 'ads-tab-menu--card', className)
  const heading = showTitle && <div id={titleId} className="ads-type-subheading-xs ads-tab-menu__title">{title}</div>
  const end = actions && !vertical && <div className="ads-tab-menu__actions">{actions}</div>

  if (tabs) {
    return (
      <div {...attributes} ref={ref as Ref<HTMLDivElement>} className={classes}>
        {heading}
        <div {...name} ref={setList} role="tablist" aria-orientation={vertical ? 'vertical' : 'horizontal'}
          className="ads-tab-menu__list" onKeyDown={moveWithKeys}>
          {items}
        </div>
        {end}
      </div>
    )
  }
  return (
    <nav {...attributes} {...name} ref={ref} className={classes}>
      {heading}
      {/* Safari drops the list for screen readers when it has no markers, so the role says it again. */}
      <ul ref={setList} role="list" className="ads-tab-menu__list">{items}</ul>
      {end}
    </nav>
  )
}

/** The arrow keys, Home and End go to another tab and show it. A column uses up and down. */
function moveWithKeys(event: KeyboardEvent<HTMLElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  const list = event.currentTarget
  const items = [...list.querySelectorAll<HTMLElement>('[role="tab"]')]
  const current = items.indexOf(event.target as HTMLElement)
  if (current < 0) return
  const vertical = list.getAttribute('aria-orientation') === 'vertical'
  const step = getComputedStyle(list).direction === 'rtl' ? -1 : 1
  const next = ({
    ...(vertical
      ? { ArrowDown: current + 1, ArrowUp: current - 1 }
      : { ArrowRight: current + step, ArrowLeft: current - step }),
    Home: 0,
    End: -1,
  } as Record<string, number>)[event.key]
  if (next === undefined) return
  event.preventDefault()
  const item = items.at(next % items.length)!
  item.focus({ preventScroll: !vertical })
  item.click()
}

/**
 * One tab of a TabMenu. A link with `href`, or a tab with a `value` inside Tabs.
 * @example
 * ```tsx
 * import { Icon, TabMenu, TabMenuItem } from '@joseebasanta/agentic-design-system'
 *
 * <TabMenu orientation="vertical" title="Settings">
 *   <TabMenuItem href="/settings/profile" aria-current="page" leadingIcon={<Icon name="user-line" />}>Profile</TabMenuItem>
 *   <TabMenuItem href="/settings/team" leadingIcon={<Icon name="group-line" />}>Team</TabMenuItem>
 * </TabMenu>
 * ```
 */
export function TabMenuItem(props: TabMenuItemProps) {
  const { children, value, href, 'aria-current': current, leadingIcon, badge, onClick, className, ref, ...attributes } = props
  const LinkComponent = useLinkComponent()
  const tabs = use(TabsContext)
  const menu = use(MenuContext)
  devWarn('TabMenuItem', getTabMenuItemIssues(props, menu !== null, tabs !== null))

  const classes = cx('ads-type-label-sm ads-tab-menu-item', className)
  const content = (
    <span className="ads-tab-menu-item__content">
      {leadingIcon && <span aria-hidden="true" className="ads-tab-menu-item__icon">{leadingIcon}</span>}
      <span className="ads-tab-menu-item__text">
        <span className="ads-tab-menu-item__label">{children}</span>
        {badge && <span className="ads-tab-menu-item__badge">{badge}</span>}
      </span>
      {/* CSS shows it on the tab that is on: with links, only the router may know which one that is. */}
      {menu?.vertical && <span aria-hidden="true" className="ads-tab-menu-item__arrow"><Icon name="arrow-right-s-line" size={20} /></span>}
    </span>
  )

  if (!tabs) {
    return (
      <li className="ads-tab-menu__row">
        {href === undefined
          ? <span {...attributes} ref={ref} aria-current={current} className={classes}>{content}</span>
          : <LinkComponent {...attributes} ref={ref as Ref<HTMLAnchorElement>} href={href} aria-current={current} className={classes} onClick={onClick}>{content}</LinkComponent>}
      </li>
    )
  }
  const selected = tabs.value === value
  return (
    <button {...attributes} ref={ref as Ref<HTMLButtonElement>} type="button" role="tab" id={tabs.id('tab', value)} data-value={value}
      aria-selected={selected} aria-controls={selected ? tabs.id('panel', value) : undefined} tabIndex={selected ? 0 : -1} className={classes}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented && !selected && value !== undefined) tabs.select(value)
      }}>
      {content}
    </button>
  )
}

/**
 * The content of one tab, inside the same Tabs as its TabMenuItem.
 * Hidden panels stay on the page, so people keep what they typed.
 * @example
 * ```tsx
 * import { TabPanel } from '@joseebasanta/agentic-design-system'
 *
 * <TabPanel value="profile"><ProfileForm /></TabPanel>
 * ```
 */
export function TabPanel(props: TabPanelProps) {
  const { value, children, className, ...attributes } = props
  const tabs = use(TabsContext)
  devWarn('TabPanel', getTabPanelIssues(props, tabs !== null))
  if (!tabs) return <div {...attributes} className={cx('ads-tab-panel', className)}>{children}</div>
  return (
    <div tabIndex={0} {...attributes} role="tabpanel" id={tabs.id('panel', value)} aria-labelledby={tabs.id('tab', value)}
      hidden={tabs.value !== value} className={cx('ads-tab-panel', className)}>
      {/* A TabMenu in here is not one of these tabs. */}
      <TabsContext value={null}>{children}</TabsContext>
    </div>
  )
}
