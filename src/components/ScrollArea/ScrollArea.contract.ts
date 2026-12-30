type CheckedProps = { children?: unknown; 'aria-label'?: string; 'aria-labelledby'?: string; orientation?: unknown }

/** Usage problems TypeScript cannot catch. Reported with devWarn; never thrown. */
export function getScrollAreaIssues(props: CheckedProps) {
  const issues: string[] = []
  if (props.children === undefined || props.children === null || props.children === false || props.children === '') {
    issues.push('needs children: the content that scrolls. It is not a scrollbar to place next to something.')
  }
  if (!props['aria-label']?.trim() && !props['aria-labelledby']?.trim()) {
    issues.push('needs a name, because the keyboard stops here to scroll. Use aria-label="Team members", or aria-labelledby with the id of a visible heading.')
  }
  if (props.orientation !== undefined) {
    issues.push('has no orientation. It scrolls in every direction in which the content does not fit. Remove the prop.')
  }
  return issues
}
