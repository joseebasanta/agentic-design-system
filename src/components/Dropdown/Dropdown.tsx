import {
  createContext, use, useEffect, useId, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState,
} from 'react'
import type { ComponentPropsWithRef, HTMLAttributes, KeyboardEvent, MouseEvent, ReactNode, Ref, RefObject } from 'react'
import { Icon } from '../../icons'
import { cx, devWarn } from '../../internal/devWarn'
import { useLinkComponent } from '../../provider/AdsProvider'
import { CompactButton } from '../CompactButton'
import { dropdownDefaults, dropdownItemDefaults, dropdownSearchDefaults } from './Dropdown.defaults'
import {
  getDropdownAnchorIssues, getDropdownGroupIssues, getDropdownIssues, getDropdownItemIssues, getDropdownSearchIssues,
} from './Dropdown.contract'
import './Dropdown.css'

export type DropdownAlign = 'start' | 'end'
export type DropdownItemControl = 'checkbox' | 'switch'

export interface DropdownProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'role' | 'popover' | 'tabIndex'> {
  /** `DropdownItem`s, in `DropdownGroup`s when there are different kinds. */
  children?: ReactNode
  /** Whether the menu is open. */
  open: boolean
  /** Runs with `false` on Escape, a click outside, and after people choose an item. */
  onOpenChange: (open: boolean) => void
  /** The button that opens the menu, as a ref. Give the button `aria-haspopup="menu"` and `aria-expanded={open}`. */
  anchor: RefObject<HTMLElement | null>
  /**
   * Which side of the button the menu lines up with. Use `end` for a button at the end of a row or
   * page. It moves by itself when it does not fit.
   * @default 'start'
   */
  align?: DropdownAlign
  /** A `DropdownSearch` above the items, for a long list. Focus starts there. */
  search?: ReactNode
  /** One `Button` that belongs to the whole list, such as "Add account", or a short text, such as a version number. */
  footer?: ReactNode
  /**
   * Shows when a search leaves no items.
   * @default 'No results found.'
   */
  emptyMessage?: ReactNode
  /** Name of the menu for screen readers. By default it is the name of the button. */
  'aria-label'?: string
  /** The panel. */
  ref?: Ref<HTMLDivElement>
}

export interface DropdownSearchProps extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'size' | 'children'> {
  /** Name of the field for screen readers: "Search people". Also the placeholder. */
  label: string
  /** The text. Your code filters the items with it. */
  value: string
  /** Runs when people type or clear the field. */
  onChange: NonNullable<ComponentPropsWithRef<'input'>['onChange']>
  /**
   * Name of the button that empties the field.
   * @default 'Clear search'
   */
  clearLabel?: string
}

export interface DropdownGroupProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'title' | 'role'> {
  /** What the items have in common: "Support". Without it, a line separates the group from the one above. */
  title?: string
  /** `DropdownItem`s. A group without items hides itself. */
  children?: ReactNode
}

export interface DropdownItemProps extends Omit<HTMLAttributes<HTMLElement>, 'children' | 'role' | 'onSelect' | 'tabIndex'> {
  /** What it does or where it goes, in a few words: "Account settings". */
  children: string
  /** Where the item goes. It renders a link, so it also opens in a new tab. */
  href?: string
  /** Runs on click, Enter or Space. Then the menu closes. */
  onClick?: (event: MouseEvent<HTMLElement>) => void
  /** Whether the item is on. It makes the item a choice, and the menu stays open. */
  checked?: boolean
  /** Runs with the new value when people switch the item on or off. */
  onCheckedChange?: (checked: boolean) => void
  /**
   * How `checked` looks: `checkbox` to pick several things from a list, `switch` for one setting that
   * works at once, such as dark mode.
   * @default 'checkbox'
   */
  control?: DropdownItemControl
  /** Short muted text after the label, such as "@james". */
  sublabel?: string
  /** One short line below the label. It makes the row 56 px high instead of 36. */
  description?: string
  /** Decorative icon: `<Icon name="settings-2-line" />`. The row sets its size. */
  leadingIcon?: ReactNode
  /**
   * A picture instead of an icon: a logo, a flag, or `<Avatar size={20} name="Wei Chen" />` (40 with a
   * `description`). Hidden from screen readers, so the label must say who or what it is.
   */
  media?: ReactNode
  /** One `<Badge>` at the end of the row: "Pro". */
  badge?: ReactNode
  /** The keys that do the same without the menu: "⌘N". Your code listens for them. */
  shortcut?: string
  /** One word that looks like a button at the end of the row: "Upgrade". The whole row does it. */
  actionLabel?: string
  /** Decorative icon at the end: `<Icon name="arrow-right-s-line" />` when the item opens a next step. */
  trailingIcon?: ReactNode
  /**
   * People can read the item but not use it. Leave out what somebody can never use.
   * @default false
   */
  disabled?: boolean
  /** The `<a>` with `href`, or the `<button>`. */
  ref?: Ref<HTMLElement>
}

/** What an untyped caller might pass. Removed, so it never reaches the DOM. */
type UnsupportedItemProps = { onSelect?: unknown; size?: unknown }

interface Menu {
  register: () => () => void
  /** Closes the menu, and gives the focus back if it is still in the menu. */
  close: () => void
}

const MenuContext = createContext<Menu | undefined>(undefined)
const itemSelector = '.ads-dropdown-item'
const getItems = (panel: HTMLElement | null) => [...panel?.querySelectorAll<HTMLElement>(itemSelector) ?? []]

/**
 * A menu that opens next to a button, with actions, links, and choices to switch on or off.
 * Use CommandMenu to search the whole product, and a Drawer for a form.
 * @example
 * ```tsx
 * import { Button, Dropdown, DropdownGroup, DropdownItem, Icon } from '@joseebasanta/agentic-design-system'
 *
 * const button = useRef<HTMLButtonElement>(null)
 * const [open, setOpen] = useState(false)
 *
 * <Button ref={button} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>Create</Button>
 * <Dropdown anchor={button} open={open} onOpenChange={setOpen}>
 *   <DropdownItem leadingIcon={<Icon name="add-line" />} onClick={createPost}>New post</DropdownItem>
 *   <DropdownGroup title="Import">
 *     <DropdownItem href="/import/drive">From Google Drive</DropdownItem>
 *   </DropdownGroup>
 * </Dropdown>
 * ```
 */
export function Dropdown(props: DropdownProps) {
  const {
    children, open = false, onOpenChange, anchor, align = dropdownDefaults.align, search, footer,
    emptyMessage = dropdownDefaults.emptyMessage, 'aria-label': label, className, ref, onKeyDown, ...rest
  } = props
  devWarn('Dropdown', getDropdownIssues(props))
  const attributes: Record<string, unknown> = { ...rest }
  delete attributes.trigger

  const root = useRef<HTMLDivElement>(null)
  const typed = useRef({ text: '', at: 0 })
  useImperativeHandle(ref, () => root.current!, [])
  const [count, setCount] = useState(0)
  const [anchorName, setAnchorName] = useState<string>()

  const change = useRef(onOpenChange)
  useLayoutEffect(() => { change.current = onOpenChange })
  const menu = useMemo<Menu>(() => ({
    register: () => {
      setCount((current) => current + 1)
      return () => setCount((current) => current - 1)
    },
    close: () => {
      if (root.current?.contains(document.activeElement)) anchor?.current?.focus()
      change.current?.(false)
    },
  }), [anchor])

  useLayoutEffect(() => {
    const panel = root.current
    if (!open || !panel) return
    const target = anchor?.current
    // Read before the focus moves: a mouse should not light up the first item, a key should.
    const byKey = target?.matches(':focus-visible') ?? false
    const place = (event?: Event) => {
      // Scrolling the menu itself moves nothing.
      if (target && !(event?.target instanceof Node && panel.contains(event.target))) placeNextTo(panel, target, align)
    }
    panel.showPopover()
    place()
    setAnchorName(target ? target.getAttribute('aria-label') ?? target.textContent.trim() : undefined)
    const field = panel.querySelector<HTMLElement>('.ads-dropdown-search__field')
    const start = field ?? (byKey ? getItems(panel)[0] : undefined) ?? panel.querySelector<HTMLElement>('.ads-dropdown__menu')
    start?.focus({ preventScroll: true })

    const pressOutside = (event: PointerEvent) => {
      const pressed = event.target as Node
      // The button closes the menu with its own click.
      if (!panel.contains(pressed) && !target?.contains(pressed)) change.current?.(false)
    }
    const resized = new ResizeObserver(() => place())
    resized.observe(panel)
    document.addEventListener('pointerdown', pressOutside, true)
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      resized.disconnect()
      document.removeEventListener('pointerdown', pressOutside, true)
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
      panel.hidePopover()
      // The focused item is gone, so the focus would be lost.
      if (document.activeElement === document.body) target?.focus()
    }
  }, [open, anchor, align])

  useEffect(() => {
    if (open && anchor?.current) devWarn('Dropdown', getDropdownAnchorIssues(anchor.current))
  }, [open, anchor])

  function moveWithKeys(event: KeyboardEvent<HTMLDivElement>) {
    const panel = event.currentTarget
    const focused = event.target as HTMLElement
    const items = getItems(panel)
    const current = items.indexOf(focused)
    const inMenu = current >= 0 || focused.matches('.ads-dropdown__menu')
    const inSearch = focused.matches('.ads-dropdown-search__field')
    const field = panel.querySelector<HTMLElement>('.ads-dropdown-search__field')
    const focus = (element: HTMLElement | null | undefined) => {
      event.preventDefault()
      element?.focus()
    }

    if (event.key === 'Escape') {
      event.stopPropagation()
      event.preventDefault()
      menu.close()
    } else if (event.key === 'Tab') {
      // The menu is one stop, between the search field and the footer.
      const stops = [...panel.querySelectorAll<HTMLElement>('input, button, a[href], .ads-dropdown__menu')]
        .filter((stop) => !stop.matches(`${itemSelector}, :disabled`))
      const stop = stops[stops.findIndex((element) => element.contains(focused)) + (event.shiftKey ? -1 : 1)]
      if (stop) focus(stop.matches('.ads-dropdown__menu') ? items[0] ?? stop : stop)
      // Not prevented: from the button, the browser goes on to what comes next.
      else menu.close()
    } else if (inSearch) {
      if (event.key === 'ArrowDown' || (event.key === 'Enter' && !event.repeat)) focus(items[0])
      else if (event.key === 'ArrowUp') focus(items.at(-1))
    } else if (!inMenu) {
      return
    } else if (event.key === 'ArrowDown') {
      focus(items[current + 1] ?? field ?? items[0])
    } else if (event.key === 'ArrowUp') {
      focus(current > 0 ? items[current - 1] : (current === 0 ? field : undefined) ?? items.at(-1))
    } else if (event.key === 'Home' || event.key === 'End') {
      focus(items.at(event.key === 'Home' ? 0 : -1))
    } else if (event.key === 'Enter' || event.key === ' ') {
      // Holding the key that opened the menu must not choose the first item. Space scrolls on a link.
      if (event.repeat) event.preventDefault()
      else if (event.key === ' ' && focused.matches('a')) {
        event.preventDefault()
        focused.click()
      }
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      // The letter lands in the field, because the focus moves before it is typed.
      if (field) return field.focus()
      const now = event.timeStamp
      const text = (now - typed.current.at < 500 ? typed.current.text : '') + event.key.toLowerCase()
      typed.current = { text, at: now }
      // The same letter again goes to the next item that starts with it.
      const again = [...text].every((letter) => letter === text[0])
      const from = again ? current + 1 : Math.max(current, 0)
      const wanted = again ? text[0]! : text
      focus([...items.slice(from), ...items.slice(0, from)]
        .find((item) => item.querySelector('.ads-dropdown-item__label')?.textContent.toLowerCase().startsWith(wanted)))
    }
  }

  return (
    <div {...attributes} ref={root} popover="manual" className={cx('ads-dropdown', className)}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (!event.defaultPrevented && !event.nativeEvent.isComposing) moveWithKeys(event)
      }}>
      {open && (
        <MenuContext value={menu}>
          {search}
          {/* Only a menu while it has items. Screen readers do not expect an empty one. */}
          <div className="ads-dropdown__menu" tabIndex={-1} role={count > 0 ? 'menu' : undefined}
            aria-label={count > 0 ? label ?? anchorName : undefined}>
            {children}
          </div>
          {/* Always there, so screen readers notice when the text changes. */}
          {search != null && <div role="status" className="ads-dropdown__status">{count === 0 && <p className="ads-type-paragraph-sm ads-dropdown__message">{emptyMessage}</p>}</div>}
          {footer != null && footer !== false && <div className="ads-type-paragraph-sm ads-dropdown__footer">{footer}</div>}
        </MenuContext>
      )}
    </div>
  )
}

/** Below the button, or above it when there is more room. Never outside the window. */
function placeNextTo(panel: HTMLElement, anchor: HTMLElement, align: DropdownAlign) {
  /** From the Figma guidelines. */
  const gap = 10
  const edge = 8
  const target = anchor.getBoundingClientRect()
  const { clientWidth, clientHeight } = document.documentElement
  const list = panel.querySelector('.ads-dropdown__menu')
  // The height with every item in view, also while the list scrolls.
  const height = panel.offsetHeight + (list ? list.scrollHeight - list.clientHeight : 0)
  const below = clientHeight - target.bottom - gap - edge
  const above = target.top - gap - edge
  const up = height > below && above > below
  const atLeft = (align === 'start') === (getComputedStyle(anchor).direction !== 'rtl')
  const left = Math.min(atLeft ? target.left : target.right - panel.offsetWidth, clientWidth - panel.offsetWidth - edge)
  panel.classList.add('ads-dropdown--anchored')
  panel.style.left = `${Math.max(edge, left)}px`
  // Held at the side of the button, so it stays there when a search makes it shorter.
  panel.style.top = up ? 'auto' : `${Math.max(edge, target.bottom + gap)}px`
  panel.style.bottom = up ? `${clientHeight - target.top + gap}px` : 'auto'
  panel.style.maxHeight = `${Math.max(120, Math.min(up ? above : below, clientHeight - 2 * edge))}px`
}

/**
 * A search field at the top of a Dropdown. Your code filters the items.
 * @example
 * ```tsx
 * import { Dropdown, DropdownSearch } from '@joseebasanta/agentic-design-system'
 *
 * <Dropdown anchor={button} open={open} onOpenChange={setOpen}
 *   search={<DropdownSearch label="Search people" value={query} onChange={(event) => setQuery(event.target.value)} />}>
 *   {found.map((person) => <DropdownItem key={person.href} href={person.href}>{person.name}</DropdownItem>)}
 * </Dropdown>
 * ```
 */
export function DropdownSearch(props: DropdownSearchProps) {
  const { label, placeholder = label, clearLabel = dropdownSearchDefaults.clearLabel, className, style, ref, ...attributes } = props
  devWarn('DropdownSearch', getDropdownSearchIssues(props, use(MenuContext) !== undefined))
  const input = useRef<HTMLInputElement>(null)
  useImperativeHandle(ref, () => input.current!, [])

  function clear() {
    const field = input.current!
    // The way a person would do it, so onChange runs with a normal event.
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(field, '')
    field.dispatchEvent(new Event('input', { bubbles: true }))
    field.focus()
  }

  return (
    <div className={cx('ads-dropdown-search', className)} style={style}>
      <Icon name="search-2-line" size={20} className="ads-dropdown-search__icon" />
      <input autoComplete="off" autoCorrect="off" spellCheck={false} {...attributes} ref={input} type="search"
        aria-label={label} placeholder={placeholder} className="ads-type-paragraph-sm ads-dropdown-search__field" />
      {attributes.value !== '' && <CompactButton size="medium" visualStyle="ghost" icon={<Icon name="close-line" />} aria-label={clearLabel} onClick={clear} />}
    </div>
  )
}

/**
 * Items of the same kind in a Dropdown. A title or a line separates them from the items above.
 * @example
 * ```tsx
 * import { DropdownGroup, DropdownItem } from '@joseebasanta/agentic-design-system'
 *
 * <DropdownGroup title="Support">
 *   <DropdownItem href="/guide">Guide</DropdownItem>
 * </DropdownGroup>
 * ```
 */
export function DropdownGroup(props: DropdownGroupProps) {
  const { title, children, className, ...rest } = props
  devWarn('DropdownGroup', getDropdownGroupIssues(props, use(MenuContext) !== undefined))
  const attributes: Record<string, unknown> = { ...rest }
  delete attributes.actions
  const id = useId()
  return (
    <div {...attributes} role="group" aria-labelledby={title ? id : undefined} className={cx('ads-dropdown-group', title && 'ads-dropdown-group--titled', className)}>
      {title && <span id={id} role="presentation" className="ads-type-subheading-xs ads-dropdown-group__title">{title}</span>}
      {children}
    </div>
  )
}

/**
 * One row of a Dropdown. Pass `href` to go somewhere, `onClick` to do something, or `checked` to
 * switch something on or off. Uses the AdsProvider `linkComponent` when set.
 * @example
 * ```tsx
 * import { DropdownItem, Icon } from '@joseebasanta/agentic-design-system'
 *
 * <DropdownItem href="/settings" leadingIcon={<Icon name="settings-2-line" />}>Settings</DropdownItem>
 * <DropdownItem onClick={duplicate} shortcut="⌘D">Duplicate</DropdownItem>
 * <DropdownItem checked={dark} onCheckedChange={setDark} control="switch">Dark mode</DropdownItem>
 * ```
 */
export function DropdownItem(props: DropdownItemProps) {
  const {
    children, href, onClick, checked, onCheckedChange, control = dropdownItemDefaults.control, sublabel, description, leadingIcon,
    media, badge, shortcut, actionLabel, trailingIcon, disabled = dropdownItemDefaults.disabled, className, ref,
    onSelect: _onSelect, size: _size, ...attributes
  } = props as DropdownItemProps & UnsupportedItemProps
  const LinkComponent = useLinkComponent()
  const menu = use(MenuContext)
  const register = menu?.register
  devWarn('DropdownItem', getDropdownItemIssues(props, menu !== undefined))
  useLayoutEffect(() => register?.(), [register])

  const choice = checked !== undefined
  const picture = media ?? leadingIcon
  const mark = choice && <span aria-hidden="true" className={`ads-dropdown-item__${control}`} />
  const shared = {
    ...attributes,
    role: choice ? 'menuitemcheckbox' : 'menuitem',
    'aria-checked': choice ? checked : undefined,
    'aria-disabled': disabled || undefined,
    // The arrow keys move between the items, so the menu is one tab stop.
    tabIndex: -1,
    className: cx('ads-dropdown-item', Boolean(description) && 'ads-dropdown-item--described', className),
    onClick: (event: MouseEvent<HTMLElement>) => {
      // Still focusable, so people can find out that it exists.
      if (disabled) return event.preventDefault()
      onClick?.(event)
      if (choice) return onCheckedChange?.(!checked)
      const newTab = href !== undefined && (event.metaKey || event.ctrlKey || event.shiftKey)
      if (!newTab) menu?.close()
    },
  }
  const content = <>
    {control === 'checkbox' && mark}
    {picture != null && picture !== false && (
      <span aria-hidden="true" className={media != null ? 'ads-dropdown-item__media' : 'ads-dropdown-item__icon'}>{picture}</span>
    )}
    <span className="ads-dropdown-item__text">
      <span className="ads-dropdown-item__title">
        <span className={cx('ads-dropdown-item__label', description ? 'ads-type-label-sm' : 'ads-type-paragraph-sm')}>{children}</span>
        {sublabel && <>{' '}<span className="ads-type-paragraph-xs ads-dropdown-item__muted">{sublabel}</span></>}
      </span>
      {description && <>{' '}<span className="ads-type-paragraph-xs ads-dropdown-item__muted">{description}</span></>}
    </span>
    {badge}
    {shortcut && <>{' '}<kbd className="ads-type-subheading-xs ads-dropdown-item__shortcut">{shortcut}</kbd></>}
    {control === 'switch' && mark}
    {actionLabel && !choice && <>{' '}<span className="ads-type-label-sm ads-dropdown-item__action">{actionLabel}</span></>}
    {trailingIcon && <span aria-hidden="true" className="ads-dropdown-item__icon ads-dropdown-item__trailing">{trailingIcon}</span>}
  </>

  return href === undefined || choice || disabled
    ? <button {...shared} ref={ref as Ref<HTMLButtonElement>} type="button">{content}</button>
    : <LinkComponent {...shared} ref={ref as Ref<HTMLAnchorElement>} href={href}>{content}</LinkComponent>
}
