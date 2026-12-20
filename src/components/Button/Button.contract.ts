/** Usage problems TypeScript cannot catch. Reported with devWarn; never thrown. */
export function getButtonIssues(props: { children?: unknown; loading?: boolean; loadingMessage?: string }) {
  const issues: string[] = []
  if (props.children == null || props.children === false || (typeof props.children === 'string' && !props.children.trim())) {
    issues.push('needs a visible label as children. For an icon-only action use IconButton with aria-label.')
  }
  if (props.loading && props.loadingMessage === undefined) {
    issues.push('loading without loadingMessage announces a generic "Action in progress." Pass a specific message such as "Saving changes."')
  }
  return issues
}

export function getIconButtonIssues(props: { 'aria-label'?: string; icon?: unknown }) {
  const issues: string[] = []
  if (typeof props['aria-label'] !== 'string' || !props['aria-label'].trim()) {
    issues.push('needs a nonempty aria-label naming the action, such as "Copy link".')
  }
  if (props.icon == null) issues.push('needs an icon, for example <Icon name="file-copy-line" size={20} />.')
  return issues
}
