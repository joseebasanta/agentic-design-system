import { Children, createContext, isValidElement, use, useCallback, useEffect, useId, useLayoutEffect, useMemo, useState } from 'react'
import type { ComponentPropsWithRef, CSSProperties, ReactNode } from 'react'
import { Icon } from '../../icons'
import { cx, devWarn } from '../../internal/devWarn'
import { Checkbox } from '../Checkbox'
import { Radio } from '../Radio'
import { ScrollArea } from '../ScrollArea'
import {
  getTableCellIssues, getTableHeaderCellIssues, getTableIssues, getTableRowIssues, getTableValueIssues,
  tableCellPriorities, tableSorts,
} from './Table.contract'
import { tableCellDefaults, tableDefaults, tableHeaderCellDefaults, tableHeaderDefaults } from './Table.defaults'
import './Table.css'

/** Height of a row: medium 64, small 48 px. */
export type TableSize = 'medium' | 'small'
/** Checkboxes for several rows, or radio buttons for one. */
export type TableSelectionMode = 'multiple' | 'single'
/** Side the content lines up with. */
export type TableAlign = 'start' | 'end'
/** `ascending` is A to Z, lowest or oldest first. */
export type TableSort = 'ascending' | 'descending'
/** How much a text stands out: `leading` is bold, `regular` is dark and `passive` is gray. */
export type TableCellPriority = 'leading' | 'regular' | 'passive'

export interface TableProps extends Omit<ComponentPropsWithRef<'table'>, 'role' | 'width'> {
  /** One `TableHeader` and one `TableBody`. */
  children?: ReactNode
  /** What is in the table, such as "Team members". Required, unless `aria-labelledby` points to the heading above it. */
  'aria-label'?: string
  /**
   * Height of a row: `medium` is 64 px, with room for a description. `small` is 48 px, for many rows of short values.
   * @default 'medium'
   */
  size?: TableSize
  /**
   * The narrowest it gets, in pixels. On a smaller screen the table scrolls sideways and the page does
   * not. Count about 140 for each column.
   */
  minWidth?: number
  /** The `value` of each selected row. With `onSelectedRowsChange`, every row gets a checkbox. */
  selectedRows?: string[]
  /**
   * Runs with the new list when people select rows. "Select all" adds or removes only the rows on
   * the page, so a selection can go on over several pages.
   */
  onSelectedRowsChange?: (selectedRows: string[]) => void
  /**
   * `multiple` has checkboxes, and one for all rows in the header. `single` has radio buttons.
   * @default 'multiple'
   */
  selectionMode?: TableSelectionMode
  /**
   * What screen readers say for the checkbox in the header. Translate it.
   * @default 'Select all rows'
   */
  selectAllLabel?: string
}

export interface TableHeaderProps extends Omit<ComponentPropsWithRef<'thead'>, 'role'> {
  /** One `TableHeaderCell` for each column, in the order of the cells. */
  children?: ReactNode
  /**
   * People cannot sort or select all now: the rows are loading, or there are none.
   * @default false
   */
  disabled?: boolean
}

export interface TableHeaderCellProps extends Omit<ComponentPropsWithRef<'th'>, 'align' | 'children' | 'scope' | 'width' | 'aria-sort'> {
  /** The name of the column, one or two words: "Amount". */
  children: string
  /**
   * `end` for amounts and other numbers people compare. Use the same on the cells of the column.
   * @default 'start'
   */
  align?: TableAlign
  /** The column the rows are sorted by has `ascending` or `descending`. The others have none. */
  sort?: TableSort
  /**
   * Makes the name a button. Runs with the direction to use now: `ascending` first, then the other one.
   * Sort the rows in your code, and pass `sort` back.
   */
  onSortChange?: (sort: TableSort) => void
  /** Width of the column, in pixels or as a part ("30%"). Leave it out on the column that takes the rest. */
  width?: CSSProperties['inlineSize']
  /**
   * Only screen readers get the name, for a column of buttons. The column is then as narrow as its buttons.
   * @default false
   */
  labelHidden?: boolean
}

export interface TableBodyProps extends Omit<ComponentPropsWithRef<'tbody'>, 'role'> {
  /** `TableRow`s. When there are none, say why under the table. */
  children?: ReactNode
}

export interface TableRowProps extends Omit<ComponentPropsWithRef<'tr'>, 'role' | 'onClick' | 'aria-selected'> {
  /** One `TableCell` for each column. */
  children?: ReactNode
  /** Which row it is, for `selectedRows`: an id. A row without it cannot be selected. */
  value?: string
}

export interface TableCellProps extends Omit<ComponentPropsWithRef<'td'>, 'align' | 'scope' | 'width'> {
  /** Text, or components such as `StatusBadge`, `Rating`, `ProgressBar` or a few `Badge`s. */
  children?: ReactNode
  /**
   * The cell that names the row, usually the first: the person, the file. Screen readers say it with
   * every other cell, and it is the name of the checkbox. One in each row.
   * @default false
   */
  rowHeader?: boolean
  /**
   * How much the text stands out: `leading` is bold, `regular` is dark, `passive` is gray. A `rowHeader`
   * is `leading`, and other cells are `regular`.
   */
  priority?: TableCellPriority
  /** A second line under the text, such as an email. Best with 64 px rows. */
  description?: ReactNode
  /**
   * A picture before the text: `Avatar`, `KeyIcon`, `PaymentIcon`, `FileFormatIcon` or a logo. Up to 40 px, or
   * 32 px in `small`. Screen readers skip it, so the text must say who or what it is.
   */
  media?: ReactNode
  /** One to three buttons for the row, as `IconButton` or `CompactButton`. Name the row in each: "Delete brown.pdf". */
  actions?: ReactNode
  /**
   * `end` for amounts and other numbers people compare. The digits line up.
   * @default 'start'
   */
  align?: TableAlign
}

interface SelectionContextValue {
  mode: TableSelectionMode
  /** One name for all radio buttons. */
  name: string
  selected: string[]
  /** The values of the rows on the page. */
  rows: string[]
  selectAllLabel: string
  onChange: (selected: string[]) => void
  /** Adds a row, and returns how to take it away. */
  register: (value: string) => () => void
}

/** Null when rows cannot be selected. */
const SelectionContext = createContext<SelectionContextValue | null>(null)
const HeaderContext = createContext(false)
/** The id of the text that names the row. */
const RowContext = createContext<string | undefined>(undefined)

/**
 * Rows of the same kind of thing, with the same facts about each, so people can compare, sort and
 * select them. It is a real HTML table. Put a `FilterBar` above it and a `Pagination` under it.
 *
 * It does not sort or filter by itself: your code gives the rows in the right order.
 * @example
 * ```tsx
 * import { Avatar, StatusBadge, Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from '@joseebasanta/agentic-design-system'
 *
 * <Table aria-label="Team members" minWidth={560}>
 *   <TableHeader>
 *     <TableHeaderCell>Name</TableHeaderCell>
 *     <TableHeaderCell>Title</TableHeaderCell>
 *     <TableHeaderCell>Status</TableHeaderCell>
 *   </TableHeader>
 *   <TableBody>
 *     <TableRow>
 *       <TableCell rowHeader media={<Avatar name="Wei Chen" size={40} />} description="wei@example.com">Wei Chen</TableCell>
 *       <TableCell>Operations manager</TableCell>
 *       <TableCell><StatusBadge status="success">Active</StatusBadge></TableCell>
 *     </TableRow>
 *   </TableBody>
 * </Table>
 * ```
 */
export function Table(props: TableProps) {
  const {
    children, size = tableDefaults.size, minWidth, selectedRows, onSelectedRowsChange, selectionMode = tableDefaults.selectionMode,
    selectAllLabel = tableDefaults.selectAllLabel, className, style, ...attributes
  } = props
  devWarn('Table', getTableIssues(props))
  const name = useId()
  const [rows, setRows] = useState<string[]>([])
  devWarn('Table', getTableValueIssues(rows))

  const register = useCallback((value: string) => {
    setRows((current) => [...current, value])
    return () => setRows((current) => {
      const index = current.indexOf(value)
      return current.filter((_, position) => position !== index)
    })
  }, [])
  const selection = useMemo<SelectionContextValue | null>(() => onSelectedRowsChange ? {
    mode: selectionMode === 'single' ? 'single' : 'multiple',
    name, rows, selectAllLabel, register, selected: selectedRows ?? [], onChange: onSelectedRowsChange,
  } : null, [selectionMode, name, rows, selectAllLabel, register, selectedRows, onSelectedRowsChange])

  return (
    <ScrollArea size="x-small" className={cx('ads-table-area', className)} style={style}
      aria-label={attributes['aria-label']} aria-labelledby={attributes['aria-labelledby']}>
      <table {...attributes} className={cx('ads-table', `ads-table--${size === 'small' ? 'small' : 'medium'}`)} style={{ minInlineSize: minWidth }}>
        <SelectionContext value={selection}>{children}</SelectionContext>
      </table>
    </ScrollArea>
  )
}

/** The gray row at the top with the names of the columns, and the checkbox that selects all rows. */
export function TableHeader(props: TableHeaderProps) {
  const { children, disabled = tableHeaderDefaults.disabled, className, ...attributes } = props
  const selection = use(SelectionContext)
  return (
    <thead {...attributes} className={cx('ads-table-header', className)}>
      <tr>
        {selection && (selection.mode === 'single'
          ? <td className="ads-table-header-cell ads-table-selection" />
          : <th scope="col" className="ads-table-header-cell ads-table-selection"><SelectAll {...selection} disabled={disabled} /></th>)}
        <HeaderContext value={disabled}>{children}</HeaderContext>
      </tr>
    </thead>
  )
}

function SelectAll({ rows, selected, selectAllLabel, onChange, disabled }: SelectionContextValue & { disabled: boolean }) {
  const count = rows.filter((value) => selected.includes(value)).length
  const all = rows.length > 0 && count === rows.length
  return (
    <Checkbox label={selectAllLabel} checked={all} indeterminate={count > 0 && !all} disabled={disabled || rows.length === 0}
      // The rows of other pages stay as they are.
      onChange={() => onChange(all ? selected.filter((value) => !rows.includes(value)) : [...new Set([...selected, ...rows])])} />
  )
}

/** The name of a column. With `onSortChange` it is a button that sorts the rows. */
export function TableHeaderCell(props: TableHeaderCellProps) {
  const {
    children, align = tableHeaderCellDefaults.align, sort: requestedSort, onSortChange, width,
    labelHidden = tableHeaderCellDefaults.labelHidden, className, style, ...attributes
  } = props
  devWarn('TableHeaderCell', getTableHeaderCellIssues(props))
  const disabled = use(HeaderContext)
  const sort = tableSorts.find((option) => option === requestedSort)
  const sortable = onSortChange && !labelHidden
  const content = (
    <>
      {children}
      {(sortable || sort) && (
        <span className={cx('ads-table-header-cell__sort', sort && 'ads-table-header-cell__sort--on')} aria-hidden="true">
          <Icon name={sort === 'ascending' ? 'arrow-up-s-fill' : sort === 'descending' ? 'arrow-down-s-fill' : 'expand-up-down-fill'} size={20} />
        </span>
      )}
    </>
  )
  return (
    <th {...attributes} scope="col" aria-sort={sort} style={{ inlineSize: width, ...style }}
      className={cx(
        'ads-table-header-cell ads-type-paragraph-sm', align === 'end' && 'ads-table-header-cell--end',
        labelHidden && 'ads-table-header-cell--label-hidden', disabled && 'ads-table-header-cell--disabled', className,
      )}>
      {sortable
        // Not the native disabled: sorting often loads the rows, and the button must keep the focus.
        ? <button type="button" className="ads-table-header-cell__label ads-table-header-cell__button" aria-disabled={disabled || undefined}
            onClick={() => { if (!disabled) onSortChange(sort === 'ascending' ? 'descending' : 'ascending') }}>{content}</button>
        : <span className="ads-table-header-cell__label">{content}</span>}
    </th>
  )
}

/** The rows of the table. */
export function TableBody({ className, ...attributes }: TableBodyProps) {
  return <tbody {...attributes} className={cx('ads-table-body', className)} />
}

/** One thing in the table. With a `value` in a table with `selectedRows`, people can select it. */
export function TableRow(props: TableRowProps) {
  const { children, value, className, ...attributes } = props
  devWarn('TableRow', getTableRowIssues(props as { onClick?: unknown }))
  const selection = use(SelectionContext)
  const titleId = useId()
  const register = selection?.register
  useLayoutEffect(() => (register && value !== undefined ? register(value) : undefined), [register, value])
  const selectable = Boolean(selection) && value !== undefined
  useEffect(() => {
    if (selectable && !document.getElementById(titleId)) {
      devWarn('TableRow', ['needs a <TableCell rowHeader>, because its text is the name of the checkbox.'])
    }
  }, [selectable, titleId])

  return (
    <tr {...attributes} className={cx('ads-table-row', className)}>
      {selection && (
        <td className="ads-table-cell ads-table-selection">
          {value !== undefined && <SelectRow {...selection} value={value} titleId={titleId} />}
        </td>
      )}
      <RowContext value={titleId}>{children}</RowContext>
    </tr>
  )
}

function SelectRow({ mode, name, selected, onChange, value, titleId }: SelectionContextValue & { value: string; titleId: string }) {
  const checked = selected.includes(value)
  // The label is only for a row without a rowHeader.
  const shared = { label: value, 'aria-labelledby': titleId, checked }
  return mode === 'single'
    ? <Radio {...shared} name={name} value={value} onChange={() => onChange([value])} />
    : <Checkbox {...shared} onChange={() => onChange(checked ? selected.filter((item) => item !== value) : [...selected, value])} />
}

/** One fact about the row: a text with a picture, a few components, or buttons. */
export function TableCell(props: TableCellProps) {
  const {
    children, rowHeader = tableCellDefaults.rowHeader, priority: requestedPriority, description, media, actions,
    align = tableCellDefaults.align, className, ...attributes
  } = props
  devWarn('TableCell', getTableCellIssues(props))
  const titleId = use(RowContext)
  const priority = tableCellPriorities.find((option) => option === requestedPriority) ?? (rowHeader ? 'leading' : 'regular')
  const items = Children.toArray(children)
  const Element = rowHeader ? 'th' : 'td'

  return (
    <Element {...attributes} scope={rowHeader ? 'row' : undefined}
      className={cx('ads-table-cell', `ads-table-cell--${priority}`, align === 'end' && 'ads-table-cell--end', className)}>
      <div className="ads-table-cell__content">
        {media && <span className="ads-table-cell__media" aria-hidden="true">{media}</span>}
        {(items.length > 0 || description) && (
          <div className="ads-table-cell__text">
            {/* Components stand next to each other. Text with a link or a bold word stays a sentence. */}
            <div id={rowHeader ? titleId : undefined} className={cx(
              'ads-table-cell__title', priority === 'leading' ? 'ads-type-label-sm' : 'ads-type-paragraph-sm',
              items.length > 0 && items.every(isValidElement) && 'ads-table-cell__title--items',
            )}>{children}</div>
            {description && <div className="ads-table-cell__description ads-type-paragraph-xs">{description}</div>}
          </div>
        )}
        {actions && <div className="ads-table-cell__actions">{actions}</div>}
      </div>
    </Element>
  )
}
