/** Usage problems TypeScript cannot catch. Reported with devWarn; never thrown. */
export function getAlertIssues(props: {
  title?: unknown
  children?: unknown
  status?: string
  icon?: unknown
  announce?: boolean
  onDismiss?: unknown
  dismissLabel?: unknown
}) {
  const issues: string[] = []
  const hasChildren = props.children !== undefined && props.children !== null && props.children !== false && props.children !== ''
  const hasTitle = typeof props.title === 'string' && props.title.trim() !== ''
  if (!hasChildren && !hasTitle) {
    issues.push('needs a message as children (and optionally a title), such as <Alert status="error">Incorrect password.</Alert>.')
  }
  if (props.icon !== undefined && props.status !== 'feature') {
    issues.push('icon can only change for status="feature". Error, warning, success and information keep their fixed icons.')
  }
  if (props.onDismiss !== undefined && typeof props.dismissLabel === 'string' && !props.dismissLabel.trim()) {
    issues.push('dismissLabel must name the dismiss action, such as "Dismiss".')
  }
  return issues
}
