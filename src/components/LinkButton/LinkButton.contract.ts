/** Usage problems TypeScript cannot catch. Reported with devWarn; never thrown. */
export function getLinkButtonIssues(props: {
  children?: unknown
  href?: unknown
  onClick?: unknown
  appearance?: string
  loading?: boolean
  disabled?: boolean
}) {
  const issues: string[] = []
  const isLink = props.href !== undefined
  if (typeof props.children !== 'string' || !props.children.trim()) {
    issues.push('needs a visible text label as children, such as <LinkButton href="/plans">Compare plans</LinkButton>.')
  }
  if (isLink) {
    if (typeof props.href !== 'string' || !props.href.trim() || props.href.trim() === '#') {
      issues.push('href must be a real destination. For an operation in the current page, omit href and pass onClick.')
    }
    if (props.appearance === 'error') issues.push('appearance="error" is for destructive actions, not links. It renders as primary.')
    if (props.loading) issues.push('loading applies to actions only. Links ignore it.')
  } else if (typeof props.onClick !== 'function') {
    issues.push('needs either href (navigation) or onClick (action).')
  }
  if (props.disabled && props.loading) issues.push('disabled and loading are mutually exclusive; disabled wins.')
  return issues
}
