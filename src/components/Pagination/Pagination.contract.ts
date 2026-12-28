const whole = (value: unknown) => typeof value === 'number' && Number.isInteger(value)

/** Usage problems TypeScript cannot catch, or that untyped code hits. Reported with devWarn; never thrown. */
export function getPaginationIssues(props: {
  page?: unknown
  pageCount?: unknown
  getHref?: unknown
  onPageChange?: unknown
  fullRadius?: unknown
  joined?: unknown
  pageLabel?: string
  itemLabel?: string
}) {
  const issues: string[] = []
  const { page, pageCount } = props
  if (!whole(pageCount) || (pageCount as number) < 1) {
    issues.push('needs pageCount as a whole number from 1. Use Math.max(1, Math.ceil(total / pageSize)).')
  } else if (!whole(page) || (page as number) < 1 || (page as number) > (pageCount as number)) {
    issues.push('needs page as a whole number from 1 to pageCount, and shows the nearest one. Go back to page 1 when a filter makes the list shorter.')
  }
  if (!props.getHref && !props.onPageChange) {
    issues.push('needs getHref for links, or onPageChange for buttons. Without them nothing happens.')
  }
  if (props.fullRadius && props.joined) {
    issues.push('joined cells share one border, so fullRadius is ignored.')
  }
  if (props.pageLabel !== undefined && !props.pageLabel.includes('{page}')) {
    issues.push('pageLabel needs {page} where the number goes, such as "Page {page} of {pageCount}".')
  }
  if (props.itemLabel !== undefined && !props.itemLabel.includes('{page}')) {
    issues.push('itemLabel needs {page}, such as "Page {page}". Otherwise every page has the same name.')
  }
  return issues
}
