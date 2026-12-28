import { useImperativeHandle, useRef } from 'react'
import type { ComponentPropsWithRef, ReactNode } from 'react'
import { Icon } from '../../icons'
import { cx, devWarn } from '../../internal/devWarn'
import { CompactButton } from '../CompactButton'
import { filterSearchDefaults } from './FilterBar.defaults'
import { getFilterBarIssues, getFilterSearchIssues } from './FilterBar.contract'
import './FilterBar.css'

export interface FilterBarProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'role'> {
  /**
   * What people see or change most, at the start: date buttons above a calendar, or a `ButtonGroup`
   * with views such as "All / Income / Expenses" above a table. Use small (36 px) buttons.
   */
  children?: ReactNode
  /** A `FilterSearch`. */
  search?: ReactNode
  /** Small buttons at the end: the button that opens a `FilterPanel`, then settings or sorting. */
  actions?: ReactNode
  /**
   * What it filters, for screen readers: "Filter transactions". Required, unless `aria-labelledby`
   * points to a visible heading.
   */
  'aria-label'?: string
}

export interface FilterSearchProps extends Omit<ComponentPropsWithRef<'input'>, 'type' | 'size' | 'children'> {
  /** Name of the field for screen readers: "Search transactions". Also the placeholder. */
  label: string
  /** The text. Your code filters with it. */
  value: string
  /** Runs when people type or clear the field. */
  onChange: NonNullable<ComponentPropsWithRef<'input'>['onChange']>
  /** The keys that move people to the field: "⌘K". Your code listens for them. */
  shortcut?: string
  /**
   * Name of the button that empties the field.
   * @default 'Clear search'
   */
  clearLabel?: string
}

/**
 * One row above a table, list or calendar to change what it shows: dates or views, a search field,
 * and a button for more filters.
 * @example
 * ```tsx
 * import { Button, FilterBar, FilterSearch, Icon } from '@joseebasanta/agentic-design-system'
 *
 * <FilterBar aria-label="Filter transactions"
 *   search={<FilterSearch label="Search transactions" value={query} onChange={(event) => setQuery(event.target.value)} />}
 *   actions={<Button size="small" appearance="neutral" visualStyle="stroke" leadingIcon={<Icon name="filter-3-fill" size={20} />} onClick={openFilters}>Filter</Button>}>
 *   <Button size="small" appearance="neutral" visualStyle="stroke" onClick={showToday}>Today</Button>
 * </FilterBar>
 * ```
 */
export function FilterBar(props: FilterBarProps) {
  const { children, search, actions, className, ...rest } = props
  devWarn('FilterBar', getFilterBarIssues(props))
  const attributes: Record<string, unknown> = { ...rest }
  delete attributes.type
  return (
    <div {...attributes} role="search" className={cx('ads-filter-bar', className)}>
      <div className="ads-filter-bar__row">
        {children && <div className="ads-filter-bar__start">{children}</div>}
        {(search || actions) && (
          <div className="ads-filter-bar__end">
            {search}
            {actions}
          </div>
        )}
      </div>
    </div>
  )
}

/**
 * The search field of a FilterBar or a FilterSection. Your code filters while people type.
 * @example
 * ```tsx
 * import { FilterSearch } from '@joseebasanta/agentic-design-system'
 *
 * <FilterSearch label="Search customers" value={query} onChange={(event) => setQuery(event.target.value)} />
 * ```
 */
export function FilterSearch(props: FilterSearchProps) {
  const { label, placeholder = label, shortcut, clearLabel = filterSearchDefaults.clearLabel, className, style, ref, ...attributes } = props
  devWarn('FilterSearch', getFilterSearchIssues(props))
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
    <div className={cx('ads-filter-search', className)} style={style}>
      <Icon name="search-2-line" size={20} className="ads-filter-search__icon" />
      <input autoComplete="off" autoCorrect="off" spellCheck={false} {...attributes} ref={input} type="search"
        aria-label={label} placeholder={placeholder} className="ads-type-paragraph-sm ads-filter-search__field" />
      {attributes.value
        ? !attributes.disabled && <CompactButton size="medium" visualStyle="ghost" icon={<Icon name="close-line" />} aria-label={clearLabel} onClick={clear} />
        : shortcut && <kbd className="ads-type-subheading-xs ads-filter-search__shortcut" aria-hidden="true">{shortcut}</kbd>}
    </div>
  )
}
