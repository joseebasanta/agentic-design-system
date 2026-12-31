export const tableSizes = ['medium', 'small'] as const
export const tableSelectionModes = ['multiple', 'single'] as const
export const tableAligns = ['start', 'end'] as const
export const tableSorts = ['ascending', 'descending'] as const
export const tableCellPriorities = ['leading', 'regular', 'passive'] as const

const empty = (value: unknown) => typeof value !== 'string' || !value.trim()
const unsupported = (name: string, value: unknown, options: readonly string[], fallback: string) =>
  value !== undefined && !options.includes(value as string)
    ? [`${name}="${String(value)}" is not supported and renders as ${fallback}. Use ${options.join(' or ')}.`] : []

/** Usage problems TypeScript cannot catch, or that untyped code hits. Reported with devWarn; never thrown. */
export function getTableIssues(props: {
  size?: unknown; selectionMode?: unknown; selectedRows?: unknown; onSelectedRowsChange?: unknown; 'aria-label'?: unknown; 'aria-labelledby'?: unknown
}) {
  const issues = [
    ...unsupported('size', props.size, tableSizes, 'medium'),
    ...unsupported('selectionMode', props.selectionMode, tableSelectionModes, 'multiple'),
  ]
  if (empty(props['aria-label']) && empty(props['aria-labelledby'])) {
    issues.push('needs a name that says what is in it: aria-label="Team members", or aria-labelledby with the id of the heading above.')
  }
  if ((props.selectedRows === undefined) !== (props.onSelectedRowsChange === undefined)) {
    issues.push('selectedRows and onSelectedRowsChange work together. Pass both so people can select rows, or none.')
  }
  return issues
}

/** Same as above, for the values of all rows. */
export function getTableValueIssues(values: string[]) {
  const repeated = [...new Set(values.filter((value, index) => values.indexOf(value) !== index))]
  return repeated.length
    ? [`two rows have the value ${repeated.map((value) => `"${value}"`).join(', ')}, so they are selected together. Use an id.`] : []
}

/** Same as above, for the title of a column. */
export function getTableHeaderCellIssues(props: { children?: unknown; align?: unknown; sort?: unknown; onSortChange?: unknown; labelHidden?: unknown }) {
  const issues = [
    ...unsupported('align', props.align, tableAligns, 'start'),
    ...unsupported('sort', props.sort, tableSorts, 'not sorted'),
  ]
  if (empty(props.children)) {
    issues.push('needs the name of the column as text. For a column of buttons, write <TableHeaderCell labelHidden>Actions</TableHeaderCell>.')
  }
  if (props.labelHidden && props.onSortChange) issues.push('a column with labelHidden cannot be sorted, because people would not see the button.')
  return issues
}

/** Same as above, for a row. */
export function getTableRowIssues(props: { onClick?: unknown }) {
  return props.onClick
    ? ['onClick on a row does not work with the keyboard. Put a link in the rowHeader cell, or a button in actions.'] : []
}

/** Same as above, for a cell. */
export function getTableCellIssues(props: { align?: unknown; priority?: unknown; children?: unknown; description?: unknown; media?: unknown }) {
  const issues = [
    ...unsupported('align', props.align, tableAligns, 'start'),
    ...unsupported('priority', props.priority, tableCellPriorities, 'regular'),
  ]
  const noText = props.children === undefined || props.children === null || props.children === ''
  if (noText && (props.media || props.description)) {
    issues.push('media and description need text next to them as children. Screen readers skip media.')
  }
  return issues
}
