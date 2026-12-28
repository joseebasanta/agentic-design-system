import { createContext, use, useEffect, useId, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ComponentPropsWithRef, FormEvent, HTMLAttributes, KeyboardEvent, ReactNode, Ref, RefObject } from 'react'
import { Icon } from '../../icons'
import { cx, devWarn } from '../../internal/devWarn'
import { filterPanelDefaults } from './FilterPanel.defaults'
import {
  getFilterGroupIssues, getFilterItemIssues, getFilterPanelIssues, getFilterSectionIssues, getFilterSectionPartIssues,
} from './FilterPanel.contract'
import './FilterPanel.css'

export type FilterPanelAlign = 'start' | 'end'

interface FilterPanelBaseProps extends Omit<HTMLAttributes<HTMLElement>, 'children' | 'role' | 'onSubmit' | 'aria-label'> {
  /** What it filters, for screen readers: "Filter transactions". */
  'aria-label': string
  /** The list at the side: one `FilterItem` for each `FilterSection`. */
  items: ReactNode
  /** One `FilterSection` for each item, with the same `value`. */
  children: ReactNode
  /** The `value` of the section people see. */
  section: string
  /** Runs with the `value` of the item people choose. */
  onSectionChange: (section: string) => void
  /**
   * Two small `Button`s: "Clear", then "Apply" with `type="submit"`. Leave it out when the page
   * changes with each choice.
   */
  footer?: ReactNode
  /** Runs when people press the submit button, or Enter in a field. Use the choices here. Then the panel closes. */
  onApply?: () => void
  /** The `<dialog>`, or a `<div>` with `inline`. */
  ref?: Ref<HTMLElement>
}

interface FilterPanelDialogProps {
  /**
   * Shows the panel inside the page or a Drawer instead of over the page.
   * @default false
   */
  inline?: false
  /** Whether it is open. */
  open: boolean
  /** Runs with `false` on Escape, a click outside and after `onApply`. Forget choices that people did not apply. */
  onOpenChange: (open: boolean) => void
  /**
   * The button it opens next to, as a ref. Give the button `aria-haspopup="dialog"` and
   * `aria-expanded={open}`. Without it, and on phones, the panel opens in the middle of the window.
   */
  anchor?: RefObject<HTMLElement | null>
  /**
   * Which side of the button the panel lines up with. It moves by itself when it does not fit.
   * @default 'end'
   */
  align?: FilterPanelAlign
}

interface FilterPanelInlineProps {
  /** Shows the panel inside the page or a Drawer instead of over the page. */
  inline: true
  open?: never
  onOpenChange?: never
  anchor?: never
  align?: never
}

export type FilterPanelProps = FilterPanelBaseProps & (FilterPanelDialogProps | FilterPanelInlineProps)

export interface FilterItemProps extends Omit<ComponentPropsWithRef<'button'>, 'children' | 'value' | 'type' | 'role' | 'disabled' | 'tabIndex'> {
  /** What people filter by, in one or two words: "Customers". */
  children: string
  /** The same `value` as its `FilterSection`. */
  value: string
  /** Decorative icon: `<Icon name="calendar-line" />`. The item sets its size. Use one on every item or on none. */
  leadingIcon?: ReactNode
  /** A small `Badge` with the number of choices that are on, so people see where they filtered. */
  badge?: ReactNode
}

export interface FilterSectionProps extends Omit<ComponentPropsWithRef<'div'>, 'title' | 'role'> {
  /** The same `value` as its `FilterItem`. */
  value: string
  /** The heading. Usually the same words as the item: "Customers". */
  title: string
  /** Decorative icon before the title, the same as in the item. */
  leadingIcon?: ReactNode
  /** One `LinkButton` for this section only, such as "Select all" or "Clear". */
  actions?: ReactNode
  /** A `FilterSearch` that stays in view while a long list scrolls. */
  search?: ReactNode
  /** `FilterGroup`s, or a `DateRangePicker` with `inline`, which fills the width. */
  children?: ReactNode
}

export interface FilterGroupProps extends Omit<ComponentPropsWithRef<'div'>, 'title' | 'role'> {
  /** Names the fields on a gray band: "Direction". Leave it out when the section has only one group. */
  title?: string
  /** `Checkbox`es or `TextInput`s. The group adds the space around and between them. */
  children?: ReactNode
}

/** What an untyped caller might pass. Removed, so it never reaches the DOM. */
type UnsupportedItemProps = { active?: unknown; href?: unknown }

interface Panel {
  section: string
  id: (part: 'item' | 'section', value: string) => string
  show: (section: string) => void
}

const PanelContext = createContext<Panel | null>(null)
const SectionContext = createContext(false)

/** The two columns need this much room. */
const wide = 600
/** Smallest distance to the edge of the window. */
const edge = 16

/**
 * A panel with several filters: a list of what people can filter by, and the choices for one of
 * them. It opens next to a button, or shows in the page with `inline`.
 * @example
 * ```tsx
 * import { Button, Checkbox, FilterGroup, FilterItem, FilterPanel, FilterSection } from '@joseebasanta/agentic-design-system'
 *
 * <Button ref={button} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>Filter</Button>
 * <FilterPanel aria-label="Filter transactions" anchor={button} open={open} onOpenChange={setOpen}
 *   section={section} onSectionChange={setSection} onApply={apply}
 *   items={<>
 *     <FilterItem value="accounts">Accounts</FilterItem>
 *     <FilterItem value="amount">Amount</FilterItem>
 *   </>}
 *   footer={<>
 *     <Button size="small" appearance="neutral" visualStyle="stroke" onClick={clear}>Clear</Button>
 *     <Button size="small" type="submit">Apply</Button>
 *   </>}>
 *   <FilterSection value="accounts" title="Accounts"><FilterGroup><Checkbox label="Savings" /></FilterGroup></FilterSection>
 *   <FilterSection value="amount" title="Amount">…</FilterSection>
 * </FilterPanel>
 * ```
 */
export function FilterPanel(props: FilterPanelProps) {
  const {
    'aria-label': label, items, children, section, onSectionChange, footer, onApply, inline = filterPanelDefaults.inline,
    open = false, onOpenChange, anchor, align = filterPanelDefaults.align, className, ref, onKeyDown, onMouseDown, onClick, ...rest
  } = props
  devWarn('FilterPanel', getFilterPanelIssues(props))
  const attributes: Record<string, unknown> = { ...rest }
  delete attributes.onSubmit

  const root = useRef<HTMLElement>(null)
  const pressedOutside = useRef(false)
  useImperativeHandle(ref, () => root.current!, [])
  const [narrow, setNarrow] = useState(false)
  const visible = inline || open

  useLayoutEffect(() => {
    const dialog = root.current
    if (inline || !open || !(dialog instanceof HTMLDialogElement)) return
    const target = anchor?.current
    if (!dialog.open) dialog.showModal()
    dialog.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus({ preventScroll: true })
    return () => {
      if (!dialog.open) return
      dialog.close()
      // Safari does not focus a button on click, so the dialog has nothing to give the focus back to.
      if (document.activeElement === document.body) target?.focus()
    }
  }, [inline, open, anchor])

  // After showModal, so the panel has a size.
  useLayoutEffect(() => {
    const element = root.current
    if (!visible || !element) return
    const place = () => {
      setNarrow(element.clientWidth < wide)
      if (element instanceof HTMLDialogElement) placeNextTo(element, anchor?.current, align)
    }
    place()
    const resized = new ResizeObserver(place)
    resized.observe(element)
    if (inline) return () => resized.disconnect()
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      resized.disconnect()
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [visible, inline, anchor, align])

  // On phones the list is a row that scrolls, and the item that is on must be in view. Not
  // scrollIntoView, because that also moves the page.
  useLayoutEffect(() => {
    const list = root.current?.querySelector('[role="tablist"]')
    const item = list?.querySelector('[aria-selected="true"]')
    if (!visible || !narrow || !list || !item) return
    const space = 12
    const row = list.getBoundingClientRect()
    const box = item.getBoundingClientRect()
    if (box.right > row.right - space) list.scrollBy({ left: box.right - row.right + space })
    else if (box.left < row.left + space) list.scrollBy({ left: box.left - row.left - space })
  }, [visible, narrow, section])

  useEffect(() => {
    if (!visible || !root.current) return
    const values = (selector: string) => [...root.current!.querySelectorAll<HTMLElement>(selector)].map((element) => element.dataset.value ?? '')
    devWarn('FilterPanel', getFilterSectionIssues(section, values('.ads-filter-item'), values('.ads-filter-section')))
  }, [visible, section])

  const id = useId()
  const show = useRef(onSectionChange)
  useLayoutEffect(() => { show.current = onSectionChange })
  const panel = useMemo<Panel>(() => ({
    section,
    id: (part, value) => `${id}-${part}-${String(value).replace(/\s+/g, '-')}`,
    show: (value) => show.current?.(value),
  }), [section, id])

  function apply(event: FormEvent) {
    // The page never reloads, and a form around the button does not hear about it.
    event.preventDefault()
    event.stopPropagation()
    if (!onApply) return
    onApply()
    if (!inline) onOpenChange?.(false)
  }

  const content = (
    <PanelContext value={panel}>
      {/* Fields of a hidden section must not stop people, so the browser checks nothing. */}
      <form noValidate className="ads-filter-panel__surface" onSubmit={apply}
        onKeyDown={(event) => {
          // Enter in the search field would apply everything, and people only want to find something.
          if (event.key === 'Enter' && (event.target as HTMLElement).matches('.ads-filter-search__field')) event.preventDefault()
        }}>
        <div role="tablist" aria-orientation={narrow ? 'horizontal' : 'vertical'} className="ads-filter-panel__items" onKeyDown={moveWithKeys}>
          {items}
        </div>
        <div className="ads-filter-panel__main">
          <div className="ads-filter-panel__sections">{children}</div>
          {footer && <div className="ads-filter-panel__footer">{footer}</div>}
        </div>
      </form>
    </PanelContext>
  )

  const classes = cx('ads-filter-panel', inline && 'ads-filter-panel--inline', narrow && 'ads-filter-panel--narrow', className)
  if (inline) {
    return (
      <div {...attributes} ref={root as Ref<HTMLDivElement>} role="group" aria-label={label} className={classes}
        onKeyDown={onKeyDown} onMouseDown={onMouseDown} onClick={onClick}>
        {content}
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
      onClose={(event) => { if (open && event.target === event.currentTarget && !event.currentTarget.open) onOpenChange?.(false) }}
      // Only the overlay is the dialog itself.
      onMouseDown={(event) => {
        onMouseDown?.(event)
        pressedOutside.current = event.target === event.currentTarget
      }}
      onClick={(event) => {
        onClick?.(event)
        if (pressedOutside.current && event.target === event.currentTarget) onOpenChange?.(false)
        pressedOutside.current = false
      }}>
      {open && content}
    </dialog>
  )
}

/** The arrow keys go to the next item and show it. All four work, because the list is a row on phones. */
function moveWithKeys(event: KeyboardEvent<HTMLElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  const items = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]')]
  const current = items.indexOf(event.target as HTMLElement)
  if (current < 0) return
  const rtl = getComputedStyle(event.currentTarget).direction === 'rtl'
  const next = {
    ArrowDown: current + 1,
    ArrowUp: current - 1,
    ArrowRight: current + (rtl ? -1 : 1),
    ArrowLeft: current + (rtl ? 1 : -1),
    Home: 0,
    End: -1,
  }[event.key]
  if (next === undefined) return
  event.preventDefault()
  const item = items.at(next % items.length)!
  item.focus()
  item.click()
}

/** Below the button, or above it when there is more room. In the middle on phones and without a button. */
function placeNextTo(dialog: HTMLDialogElement, anchor: HTMLElement | null | undefined, align: FilterPanelAlign) {
  const anchored = anchor != null && window.innerWidth >= 640
  dialog.classList.toggle('ads-filter-panel--anchored', anchored)
  if (!anchored) return
  const gap = 16
  const target = anchor.getBoundingClientRect()
  const { offsetWidth: width, offsetHeight: height } = dialog
  const { clientWidth, clientHeight } = document.documentElement
  const atLeft = (align === 'start') === (getComputedStyle(anchor).direction !== 'rtl')
  const left = Math.min(atLeft ? target.left : target.right - width, clientWidth - width - edge)
  const below = target.bottom + gap
  const above = target.top - gap - height
  const lowest = clientHeight - height - edge
  const top = below > lowest && above >= edge ? above : Math.min(below, lowest)
  dialog.style.setProperty('--ads-filter-panel-left', `${Math.max(edge, left)}px`)
  dialog.style.setProperty('--ads-filter-panel-top', `${Math.max(edge, top)}px`)
}

/**
 * One filter in the list of a FilterPanel. It shows the FilterSection with the same `value`.
 * @example
 * ```tsx
 * import { Badge, FilterItem, Icon } from '@joseebasanta/agentic-design-system'
 *
 * <FilterItem value="customers" leadingIcon={<Icon name="user-6-line" />} badge={<Badge size="small">2</Badge>}>Customers</FilterItem>
 * ```
 */
export function FilterItem(props: FilterItemProps) {
  const { children, value, leadingIcon, badge, onClick, className, active: _active, href: _href, ...attributes } = props as FilterItemProps & UnsupportedItemProps
  const panel = use(PanelContext)
  devWarn('FilterItem', getFilterItemIssues(props, panel !== null))
  const selected = panel?.section === value
  return (
    <button {...attributes} type="button" role="tab" id={panel?.id('item', value)} data-value={value}
      aria-selected={selected} aria-controls={panel?.id('section', value)} tabIndex={selected ? 0 : -1}
      className={cx('ads-type-label-sm ads-filter-item', className)}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented && !selected) panel?.show(value)
      }}>
      {leadingIcon && <span aria-hidden="true" className="ads-filter-item__icon">{leadingIcon}</span>}
      <span className="ads-filter-item__label">{children}</span>
      {badge}
      <Icon name="arrow-right-s-line" size={20} className="ads-filter-item__arrow" />
    </button>
  )
}

/**
 * The choices of one filter: a header with its name, an optional search field, and the content,
 * which scrolls when it is long.
 * @example
 * ```tsx
 * import { FilterGroup, FilterSection, Icon, LinkButton } from '@joseebasanta/agentic-design-system'
 *
 * <FilterSection value="customers" title="Customers" leadingIcon={<Icon name="user-6-line" />}
 *   actions={<LinkButton appearance="neutral" onClick={selectAll}>Select all</LinkButton>}>
 *   <FilterGroup>…</FilterGroup>
 * </FilterSection>
 * ```
 */
export function FilterSection(props: FilterSectionProps) {
  const { value, title, leadingIcon, actions, search, children, className, ...attributes } = props
  const panel = use(PanelContext)
  devWarn('FilterSection', getFilterSectionPartIssues(props, panel !== null))
  return (
    // The other sections stay, out of sight, so the panel keeps its size and people keep what they typed.
    <div {...attributes} role="tabpanel" id={panel?.id('section', value)} aria-labelledby={panel?.id('item', value)} data-value={value}
      className={cx('ads-filter-section', panel !== null && panel.section !== value && 'ads-filter-section--away', className)}>
      <div className="ads-filter-section__header">
        {leadingIcon && <span aria-hidden="true" className="ads-filter-section__icon">{leadingIcon}</span>}
        <h2 className="ads-type-label-sm ads-filter-section__title">{title}</h2>
        {actions}
      </div>
      {search && <div className="ads-filter-section__search">{search}</div>}
      <div className="ads-filter-section__body"><SectionContext value>{children}</SectionContext></div>
    </div>
  )
}

/**
 * Checkboxes or fields that belong together in a FilterSection, below a title or a line.
 * @example
 * ```tsx
 * import { Checkbox, FilterGroup } from '@joseebasanta/agentic-design-system'
 *
 * <FilterGroup title="Direction">
 *   <Checkbox label="Money in" />
 *   <Checkbox label="Money out" />
 * </FilterGroup>
 * ```
 */
export function FilterGroup(props: FilterGroupProps) {
  const { title, children, className, ...attributes } = props
  devWarn('FilterGroup', getFilterGroupIssues(use(SectionContext)))
  const id = useId()
  const named = Boolean(title || attributes['aria-label'] || attributes['aria-labelledby'])
  return (
    <div {...attributes} role={named ? 'group' : undefined} aria-labelledby={title ? id : attributes['aria-labelledby']}
      className={cx('ads-filter-group', Boolean(title) && 'ads-filter-group--titled', className)}>
      {title && <h3 id={id} className="ads-type-subheading-xs ads-filter-group__title">{title}</h3>}
      <div className="ads-filter-group__content">{children}</div>
    </div>
  )
}
