/** Usage problems TypeScript cannot catch. Reported with devWarn; never thrown. */
export function getLabelIssues(props: {
  children?: unknown
  htmlFor?: unknown
  id?: unknown
  sublabel?: unknown
  required?: unknown
  disabled?: unknown
}) {
  const issues: string[] = []
  if (typeof props.children !== 'string' || !props.children.trim()) {
    issues.push('needs text as children, such as <Label htmlFor="role">Role</Label>.')
  }
  if (!props.htmlFor && !props.id) {
    issues.push('names nothing. Pass htmlFor with the id of the field, or an id for the aria-labelledby of a group.')
  }
  if (props.required && typeof props.sublabel === 'string' && /optional/i.test(props.sublabel)) {
    issues.push('is required but its sublabel says "optional".')
  }
  if (props.disabled !== undefined) {
    issues.push('disabled does nothing. The label of a disabled field stays readable; set disabled on the field.')
  }
  return issues
}
