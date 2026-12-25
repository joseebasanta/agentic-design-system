/** Usage problems TypeScript cannot catch. Reported with devWarn; never thrown. */
export function getBannerIssues(props: {
  title?: unknown
  children?: unknown
  status?: string
  icon?: unknown
  onDismiss?: unknown
  dismissLabel?: unknown
}) {
  const issues: string[] = []
  const hasChildren = props.children !== undefined && props.children !== null && props.children !== false && props.children !== ''
  const hasTitle = typeof props.title === 'string' && props.title.trim() !== ''
  if (!hasChildren && !hasTitle) {
    issues.push('needs a title, a message as children, or both, such as <Banner title="Planned maintenance">Sunday, 02:00 to 04:00 UTC.</Banner>.')
  }
  if (props.icon !== undefined && props.status !== 'feature') {
    issues.push('icon can only change for status="feature". Error, warning, success and information keep their fixed icons.')
  }
  if (props.onDismiss !== undefined && typeof props.dismissLabel === 'string' && !props.dismissLabel.trim()) {
    issues.push('dismissLabel must name the dismiss action, such as "Dismiss".')
  }
  return issues
}
