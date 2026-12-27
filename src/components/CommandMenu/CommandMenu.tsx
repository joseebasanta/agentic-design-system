import { createContext, use, useCallback, useId, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ComponentPropsWithRef, HTMLAttributes, KeyboardEvent, MouseEvent, ReactNode, Ref, RefObject } from 'react'
import { Icon } from '../../icons'
import { cx, devWarn } from '../../internal/devWarn'
import { useLinkComponent } from '../../provider/AdsProvider'
import { CompactButton } from '../CompactButton'
import {
  commandMenuDefaults, commandMenuFooterDefaults, commandMenuInputDefaults, commandMenuItemDefaults, commandMenuListDefaults,
} from './CommandMenu.defaults'
import {
  getCommandMenuGroupIssues, getCommandMenuInputIssues, getCommandMenuIssues, getCommandMenuItemIssues,
} from './CommandMenu.contract'
import './CommandMenu.css'

interface CommandMenuBaseProps extends Omit<HTMLAttributes<HTMLElement>, 'children' | 'role'> {
  /** `CommandMenuInput` first, then `CommandMenuList`, and `CommandMenuFooter` if you want it. */
  children?: ReactNode
  /**
   * Name of the menu for screen readers.
   * @default 'Command menu'
   */
  'aria-label'?: string
  /** The `<dialog>`, or a `<div>` with `inline`. */
  ref?: Ref<HTMLElement>
}

interface CommandMenuDialogProps {
  /**
   * Shows the menu inside the page instead of in a dialog, such as on a search page. It has no
   * overlay and no close button.
   * @default false
   */
  inline?: false
  /** Whether the menu is open. What people typed is cleared each time it closes, unless you control the input. */
  open: boolean
  /** Runs with `false` on Escape, the close button, a click outside, and after an item is chosen. */
  onOpenChange: (open: boolean) => void
}

interface CommandMenuInlineProps {
  /** Shows the menu inside the page instead of in a dialog. */
  inline: true
  open?: never
  onOpenChange?: never
}

export type CommandMenuProps = CommandMenuBaseProps & (CommandMenuDialogProps | CommandMenuInlineProps)

export interface CommandMenuInputProps extends Omit<ComponentPropsWithRef<'input'>, 'children' | 'role' | 'size' | 'type'> {
  /** Says what people can find: "Search or jump to". Screen readers read it, and it is the placeholder too. */
  label: string
  /** An example of what to type, when it helps more than the label. */
  placeholder?: string
  /** The keys that open the menu, as people see them: "⌘K" on a Mac, "Ctrl K" elsewhere. Your code listens for them. */
  shortcut?: string
  /**
   * Name of the close button for screen readers.
   * @default 'Close'
   */
  dismissLabel?: string
}

export interface CommandMenuListProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** `CommandMenuGroup`s. Render only what matches; an empty group hides itself. */
  children?: ReactNode
  /**
   * Shows when there are no items. Say what to try next.
   * @default 'No results found.'
   */
  emptyMessage?: ReactNode
  /**
   * Set it while results are on their way, so people do not read "No results" too early.
   * @default false
   */
  loading?: boolean
  /**
   * Shows while `loading`, if there are no items yet.
   * @default 'Searching…'
   */
  loadingMessage?: string
}

export interface CommandMenuGroupProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'title' | 'role'> {
  /** What the items have in common, with the total if it helps: "Results (4)". */
  title?: string
  /** Name for screen readers, when the group has no visible title. */
  'aria-label'?: string
  /** One control next to the title: `<LinkButton size="small" appearance="neutral" underline="interaction" href="…">See all</LinkButton>`. */
  actions?: ReactNode
  /** `CommandMenuItem`s. */
  children?: ReactNode
}

export interface CommandMenuItemProps extends Omit<HTMLAttributes<HTMLElement>, 'children' | 'role' | 'onSelect' | 'aria-selected' | 'tabIndex'> {
  /** The page, person or action, in a few words: "View your cards". */
  children: string
  /** Where the item goes. It renders a link, so it also opens in a new tab. */
  href?: string
  /** Runs on click or Enter. Then the menu closes. */
  onClick?: (event: MouseEvent<HTMLElement>) => void
  /** Short muted text after the label, such as "@james". */
  sublabel?: string
  /** One short line below the label. It makes the row 64 px high instead of 40. */
  description?: string
  /** Decorative icon: `<Icon name="bank-card-line" />`. The row sets its size. */
  leadingIcon?: ReactNode
  /**
   * A picture instead of an icon: a logo, a flag, or `<Avatar size={20} name="Wei Chen" />` (40 with a
   * `description`). Hidden from screen readers, so the label must say who or what it is.
   */
  media?: ReactNode
  /** One `<Badge>` at the end of the row: "New". */
  badge?: ReactNode
  /** The keys that do the same without the menu: "⌘N". Your code listens for them. */
  shortcut?: string
  /**
   * Keeps the menu open after choosing the item, when it leads to another step in the menu.
   * @default false
   */
  keepOpen?: boolean
  /** The `<a>` with `href`, or the `<button>`. */
  ref?: Ref<HTMLElement>
}

export interface CommandMenuFooterProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** Where to go when nothing fits: a short text with a `LinkButton`. */
  children?: ReactNode
  /**
   * Text next to the arrow keys.
   * @default 'Navigate'
   */
  navigateLabel?: string
  /**
   * Text next to the Enter key.
   * @default 'Select'
   */
  selectLabel?: string
}

/** What an untyped caller might pass. Removed, so it never reaches the DOM. */
type UnsupportedItemProps = { disabled?: unknown; onSelect?: unknown; active?: unknown; selected?: unknown; size?: unknown; value?: unknown }

interface Menu {
  /** Every item that is rendered, with the group it is in. */
  items: ReadonlyMap<string, string>
  register: (item: string, group: string) => () => void
  highlighted?: string
  highlight: (item: string | undefined) => void
  /** Moves the highlight up or down, and starts again at the other end. */
  move: (step: 1 | -1) => void
  /** Clicks the highlighted item. False when there is none. */
  run: (event: KeyboardEvent) => boolean
  /** Undefined when the menu is inline. */
  close?: () => void
  input: RefObject<HTMLInputElement | null>
  list: RefObject<HTMLDivElement | null>
}

const MenuContext = createContext<Menu | undefined>(undefined)
const GroupContext = createContext<string | undefined>(undefined)

/**
 * A search panel that opens over the page with ⌘K or a button. People type to find a page, a person
 * or an action, move with the arrow keys and press Enter.
 *
 * Your code decides the results and listens for ⌘K. Use TextInput for a search box that filters the
 * page, and links for the main navigation.
 * @example
 * ```tsx
 * import { CommandMenu, CommandMenuGroup, CommandMenuInput, CommandMenuItem, CommandMenuList, Icon } from '@joseebasanta/agentic-design-system'
 *
 * <CommandMenu open={open} onOpenChange={setOpen}>
 *   <CommandMenuInput label="Search or jump to" value={query} onChange={(event) => setQuery(event.target.value)} />
 *   <CommandMenuList emptyMessage={`Nothing matches "${query}".`}>
 *     <CommandMenuGroup title={`Pages (${pages.length})`}>
 *       {pages.map((page) => (
 *         <CommandMenuItem key={page.href} href={page.href} leadingIcon={<Icon name="file-text-line" />}>{page.name}</CommandMenuItem>
 *       ))}
 *     </CommandMenuGroup>
 *   </CommandMenuList>
 * </CommandMenu>
 * ```
 */
export function CommandMenu(props: CommandMenuProps) {
  const {
    children,
    inline = commandMenuDefaults.inline,
    open = false,
    onOpenChange,
    'aria-label': label = commandMenuDefaults['aria-label'],
    className,
    ref,
    onKeyDown,
    onMouseDown,
    onClick,
    ...attributes
  } = props
  devWarn('CommandMenu', getCommandMenuIssues(props))

  const root = useRef<HTMLElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const pressedOutside = useRef(false)
  useImperativeHandle(ref, () => root.current!, [])

  const [items, setItems] = useState<ReadonlyMap<string, string>>(new Map())
  const [highlighted, highlight] = useState<string>()

  const register = useCallback((item: string, group: string) => {
    setItems((current) => new Map(current).set(item, group))
    return () => setItems((current) => {
      const next = new Map(current)
      next.delete(item)
      return next
    })
  }, [])

  // The first result is always ready for Enter: when the menu opens, after typing, and when the
  // highlighted item is gone.
  useLayoutEffect(() => {
    if (highlighted !== undefined && items.has(highlighted)) return
    highlight(getOptions(list.current)[0]?.id)
    if (list.current) list.current.scrollTop = 0
  }, [items, highlighted])

  useLayoutEffect(() => {
    const dialog = root.current
    if (inline || !(dialog instanceof HTMLDialogElement)) return
    if (open && !dialog.open) {
      dialog.showModal()
      input.current?.focus()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [inline, open])

  const menu = useMemo<Menu>(() => ({
    items,
    register,
    highlighted,
    highlight,
    move(step) {
      const options = getOptions(list.current)
      if (options.length === 0) return
      const current = options.findIndex((option) => option.id === highlighted)
      const next = options[(current + step + options.length) % options.length]
      highlight(next.id)
      next.scrollIntoView({ block: 'nearest' })
    },
    run({ metaKey, ctrlKey, shiftKey }) {
      const option = getOptions(list.current).find(({ id }) => id === highlighted)
      // A real click, so links, routers and "open in a new tab" keys work as with a mouse.
      option?.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true, view: window, metaKey, ctrlKey, shiftKey }))
      return option !== undefined
    },
    close: inline ? undefined : () => onOpenChange?.(false),
    input,
    list,
  }), [items, register, highlighted, inline, onOpenChange])

  const classes = cx('ads-command-menu', inline && 'ads-command-menu--inline', className)
  if (inline) {
    return (
      <div {...attributes} ref={root as Ref<HTMLDivElement>} role="search" aria-label={label} className={classes}
        onKeyDown={onKeyDown} onMouseDown={onMouseDown} onClick={onClick}>
        <MenuContext value={menu}>{children}</MenuContext>
      </div>
    )
  }

  return (
    <dialog {...attributes} ref={root as Ref<HTMLDialogElement>} aria-label={label} className={classes}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.key !== 'Escape' || event.defaultPrevented || event.nativeEvent.isComposing) return
        event.preventDefault()
        event.stopPropagation()
        onOpenChange?.(false)
      }}
      // The back gesture on Android, which sends no key.
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return
        event.preventDefault()
        onOpenChange?.(false)
      }}
      // Browsers may close a dialog by themselves. Tell the product, so `open` stays true to the screen.
      // The event arrives late: after a quick reopen the dialog is open again, and that is not a close.
      onClose={(event) => { if (open && event.target === event.currentTarget && !event.currentTarget.open) onOpenChange?.(false) }}
      // Only the overlay is the dialog itself. Selecting text and letting go outside does not count.
      onMouseDown={(event) => {
        onMouseDown?.(event)
        pressedOutside.current = event.target === event.currentTarget
      }}
      onClick={(event) => {
        onClick?.(event)
        if (pressedOutside.current && event.target === event.currentTarget) onOpenChange?.(false)
        pressedOutside.current = false
      }}>
      {open && <div className="ads-command-menu__panel"><MenuContext value={menu}>{children}</MenuContext></div>}
    </dialog>
  )
}

/** Items in the order people see them. */
function getOptions(list: HTMLElement | null) {
  return [...(list?.querySelectorAll<HTMLElement>('[role="option"]') ?? [])]
}

/**
 * The search field of a CommandMenu. Focus stays here while the arrow keys move through the results.
 * Native input attributes, events and `ref` go to the `<input>`; `className` and `style` go to the row.
 * @example
 * ```tsx
 * import { CommandMenuInput } from '@joseebasanta/agentic-design-system'
 *
 * <CommandMenuInput label="Search or jump to" shortcut="⌘K" value={query} onChange={(event) => setQuery(event.target.value)} />
 * ```
 */
export function CommandMenuInput(props: CommandMenuInputProps) {
  const {
    label,
    placeholder = label,
    shortcut,
    dismissLabel = commandMenuInputDefaults.dismissLabel,
    className,
    style,
    ref,
    onChange,
    onKeyDown,
    ...attributes
  } = props
  const menu = use(MenuContext)
  devWarn('CommandMenuInput', getCommandMenuInputIssues(props, menu !== undefined))
  const own = useRef<HTMLInputElement>(null)
  const input = menu?.input ?? own
  useImperativeHandle(ref, () => input.current!, [input])

  const lists = [...new Set(menu?.items.values())]
  const highlighted = menu?.highlighted !== undefined && menu.items.has(menu.highlighted) ? menu.highlighted : undefined

  return (
    <div className={cx('ads-command-menu-input', className)} style={style}>
      <Icon name="search-2-line" size={20} className="ads-command-menu-input__icon" />
      <input autoComplete="off" autoCorrect="off" spellCheck={false} {...attributes}
        ref={input}
        type="text"
        role="combobox"
        aria-label={label}
        aria-autocomplete="list"
        aria-expanded={lists.length > 0}
        aria-controls={lists.join(' ') || undefined}
        aria-activedescendant={highlighted}
        placeholder={placeholder}
        className="ads-type-paragraph-sm ads-command-menu-input__field"
        onChange={(event) => {
          onChange?.(event)
          menu?.highlight(undefined)
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          // While composing, for example Japanese, these keys belong to the keyboard's own list.
          if (!menu || event.defaultPrevented || event.nativeEvent.isComposing || event.altKey) return
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            menu.move(event.key === 'ArrowDown' ? 1 : -1)
          } else if (event.key === 'Enter') {
            // Holding Enter on the button that opened the menu must not choose the first item.
            if (event.repeat || menu.run(event)) event.preventDefault()
          }
        }} />
      {shortcut && <kbd className="ads-type-subheading-xs ads-command-menu__shortcut" aria-hidden="true">{shortcut}</kbd>}
      {menu?.close && <CompactButton size="medium" icon={<Icon name="close-line" />} aria-label={dismissLabel} onClick={menu.close} />}
    </div>
  )
}

/**
 * The results of a CommandMenu. It scrolls when they do not fit, and says when there are none.
 * @example
 * ```tsx
 * import { CommandMenuGroup, CommandMenuItem, CommandMenuList } from '@joseebasanta/agentic-design-system'
 *
 * <CommandMenuList loading={searching} emptyMessage="No people found. Try an email address.">
 *   <CommandMenuGroup title="People">
 *     <CommandMenuItem href="/people/wei">Wei Chen</CommandMenuItem>
 *   </CommandMenuGroup>
 * </CommandMenuList>
 * ```
 */
export function CommandMenuList(props: CommandMenuListProps) {
  const {
    children,
    emptyMessage = commandMenuListDefaults.emptyMessage,
    loading = commandMenuListDefaults.loading,
    loadingMessage = commandMenuListDefaults.loadingMessage,
    className,
    ref,
    ...attributes
  } = props
  const menu = use(MenuContext)
  const own = useRef<HTMLDivElement>(null)
  const list = menu?.list ?? own
  useImperativeHandle(ref, () => list.current!, [list])

  return (
    <div {...attributes} ref={list} className={cx('ads-command-menu-list', className)}>
      {children}
      {/* Always there, so screen readers notice when the text changes. */}
      <div role="status">
        {menu?.items.size === 0 && (
          <p className="ads-type-paragraph-sm ads-command-menu-list__message">{loading ? loadingMessage : emptyMessage}</p>
        )}
      </div>
    </div>
  )
}

/**
 * Items of the same kind, with a title. It hides itself while it has no items.
 * @example
 * ```tsx
 * import { CommandMenuGroup, CommandMenuItem, LinkButton } from '@joseebasanta/agentic-design-system'
 *
 * <CommandMenuGroup title="Results (4)"
 *   actions={<LinkButton size="small" appearance="neutral" underline="interaction" href="/search">See all</LinkButton>}>
 *   <CommandMenuItem href="/cards">View your cards</CommandMenuItem>
 * </CommandMenuGroup>
 * ```
 */
export function CommandMenuGroup(props: CommandMenuGroupProps) {
  const { title, actions, children, 'aria-label': label, className, ...attributes } = props
  const menu = use(MenuContext)
  devWarn('CommandMenuGroup', getCommandMenuGroupIssues(props, menu !== undefined))
  const id = useId()
  const titleId = `${id}-title`
  const empty = menu !== undefined && ![...menu.items.values()].includes(id)

  return (
    <div {...attributes} hidden={empty} className={cx('ads-command-menu-group', className)}>
      {(title || actions != null) && (
        <div className="ads-command-menu-group__header">
          {title && <span id={titleId} className="ads-type-label-xs ads-command-menu-group__title">{title}</span>}
          {actions}
        </div>
      )}
      {/* A list of its own, because a list box may not contain the control next to the title. */}
      <div role="listbox" id={id} aria-labelledby={title ? titleId : undefined} aria-label={title ? undefined : label}>
        <GroupContext value={id}>{children}</GroupContext>
      </div>
    </div>
  )
}

/**
 * One result: a page, a person or an action. Pass `href` to go somewhere, or `onClick` to do
 * something. Uses the AdsProvider `linkComponent` when set, so client-side routing works.
 * @example
 * ```tsx
 * import { Avatar, CommandMenuItem, Icon } from '@joseebasanta/agentic-design-system'
 *
 * <CommandMenuItem href="/cards" leadingIcon={<Icon name="bank-card-line" />}>View your cards</CommandMenuItem>
 * <CommandMenuItem href="/people/james" sublabel="@james" media={<Avatar size={20} name="James Brown" />}>James Brown</CommandMenuItem>
 * <CommandMenuItem onClick={createInvoice} shortcut="⌘N">Create invoice</CommandMenuItem>
 * ```
 */
export function CommandMenuItem(props: CommandMenuItemProps) {
  const {
    children,
    href,
    onClick,
    sublabel,
    description,
    leadingIcon,
    media,
    badge,
    shortcut,
    keepOpen = commandMenuItemDefaults.keepOpen,
    className,
    id: requestedId,
    ref,
    onMouseDown,
    onPointerMove,
    disabled,
    onSelect: _onSelect,
    active: _active,
    selected: _selected,
    size: _size,
    value: _value,
    ...attributes
  } = props as CommandMenuItemProps & UnsupportedItemProps
  const LinkComponent = useLinkComponent()
  const menu = use(MenuContext)
  const group = use(GroupContext)
  const generatedId = useId()
  const id = requestedId ?? generatedId
  const register = menu?.register
  const hidden = Boolean(disabled)
  devWarn('CommandMenuItem', getCommandMenuItemIssues(props, group !== undefined))

  useLayoutEffect(() => {
    if (group !== undefined && !hidden) return register?.(id, group)
  }, [register, id, group, hidden])

  if (hidden) return null

  const highlighted = menu?.highlighted === id
  const picture = media ?? leadingIcon
  const shared = {
    ...attributes,
    id,
    role: 'option',
    'aria-selected': highlighted,
    // The search field keeps the focus, so items are not tab stops.
    tabIndex: -1,
    className: cx('ads-command-menu-item', Boolean(description) && 'ads-command-menu-item--described', className),
    onMouseDown: (event: MouseEvent<HTMLElement>) => {
      onMouseDown?.(event)
      event.preventDefault()
    },
    // Not on enter: when the arrow keys scroll the list, items pass under a mouse that is not moving.
    onPointerMove: (event: Parameters<NonNullable<typeof onPointerMove>>[0]) => {
      onPointerMove?.(event)
      if (!highlighted) menu?.highlight(id)
    },
    onClick: (event: MouseEvent<HTMLElement>) => {
      onClick?.(event)
      const newTab = href !== undefined && (event.metaKey || event.ctrlKey || event.shiftKey)
      if (!keepOpen && !newTab) menu?.close?.()
    },
  }
  const content = <>
    {picture != null && picture !== false && (
      <span aria-hidden="true" className={media != null ? 'ads-command-menu-item__media' : 'ads-command-menu-item__icon'}>{picture}</span>
    )}
    <span className="ads-command-menu-item__text">
      <span className="ads-command-menu-item__title">
        <span className={description ? 'ads-type-label-sm' : 'ads-type-paragraph-sm'}>{children}</span>
        {sublabel && <>{' '}<span className="ads-type-paragraph-xs ads-command-menu-item__muted">{sublabel}</span></>}
      </span>
      {description && <>{' '}<span className="ads-type-paragraph-xs ads-command-menu-item__muted">{description}</span></>}
    </span>
    {badge}
    {shortcut
      ? <kbd className="ads-type-subheading-xs ads-command-menu__shortcut">{shortcut}</kbd>
      : <span className="ads-command-menu-item__arrow" aria-hidden="true"><Icon name="arrow-right-s-line" size={20} /></span>}
  </>

  return href === undefined
    ? <button {...shared} ref={ref as Ref<HTMLButtonElement>} type="button">{content}</button>
    : <LinkComponent {...shared} ref={ref as Ref<HTMLAnchorElement>} href={href}>{content}</LinkComponent>
}

/**
 * The last row of a CommandMenu: which keys to press, and where to go when nothing fits.
 * @example
 * ```tsx
 * import { CommandMenuFooter, LinkButton } from '@joseebasanta/agentic-design-system'
 *
 * <CommandMenuFooter>
 *   Not what you're looking for? Try the <LinkButton size="small" href="/help">Help Center</LinkButton>
 * </CommandMenuFooter>
 * ```
 */
export function CommandMenuFooter(props: CommandMenuFooterProps) {
  const {
    children,
    navigateLabel = commandMenuFooterDefaults.navigateLabel,
    selectLabel = commandMenuFooterDefaults.selectLabel,
    className,
    ...attributes
  } = props
  return (
    <div {...attributes} className={cx('ads-type-paragraph-xs ads-command-menu-footer', className)}>
      {/* Screen readers already say how to use the search field. */}
      <div className="ads-command-menu-footer__keys" aria-hidden="true">
        <kbd className="ads-command-menu-footer__key"><Icon name="arrow-up-line" size={16} /></kbd>
        <kbd className="ads-command-menu-footer__key"><Icon name="arrow-down-line" size={16} /></kbd>
        <span>{navigateLabel}</span>
        <kbd className="ads-command-menu-footer__key ads-command-menu-footer__key--next"><Icon name="corner-down-left-line" size={16} /></kbd>
        <span>{selectLabel}</span>
      </div>
      {children != null && children !== false && <div className="ads-command-menu-footer__help">{children}</div>}
    </div>
  )
}
