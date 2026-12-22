/** Usage problems TypeScript cannot catch. Reported with devWarn; never thrown. */
export function getDividerIssues(props: { variant?: string; children?: unknown }) {
  const issues: string[] = []
  const hasContent = props.children !== undefined && props.children !== null && props.children !== false && props.children !== ''
  const variant = props.variant ?? 'line'
  if ((variant === 'line' || variant === 'line-spacing') && hasContent) {
    issues.push(`variant="${variant}" has no content slot; children are ignored. Use variant="text-line" for "OR" between options.`)
  }
  if ((variant === 'text' || variant === 'solid-text' || variant === 'text-line') && !hasContent) {
    issues.push(`variant="${variant}" needs children, such as <Divider variant="text-line">or</Divider>.`)
  }
  return issues
}
