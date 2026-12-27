const missing = (value: unknown) => value == null || value === false || value === ''
const blank = (value: unknown) => typeof value !== 'string' || !value.trim()

/** Usage problems TypeScript cannot catch, or that untyped code hits. Reported with devWarn; never thrown. */
export function getFilterBarIssues(props: {
  'aria-label'?: unknown
  'aria-labelledby'?: unknown
  children?: unknown
  search?: unknown
  actions?: unknown
  type?: unknown
}) {
  const issues: string[] = []
  if (blank(props['aria-label']) && blank(props['aria-labelledby'])) {
    issues.push('needs an aria-label that says what it filters, such as aria-label="Filter transactions".')
  }
  if (missing(props.children) && missing(props.search) && missing(props.actions)) {
    issues.push('is empty. Pass buttons as children, a FilterSearch as search, or buttons as actions.')
  }
  if (props.type !== undefined) issues.push('type is ignored. Put date buttons or view buttons in children.')
  return issues
}

export function getFilterSearchIssues(props: { label?: unknown; value?: unknown; onChange?: unknown }) {
  const issues: string[] = []
  if (blank(props.label)) issues.push('needs a label that says what people can find, such as label="Search transactions".')
  if (props.value === undefined || typeof props.onChange !== 'function') {
    issues.push('needs value and onChange, such as value={query} onChange={(event) => setQuery(event.target.value)}.')
  }
  return issues
}
