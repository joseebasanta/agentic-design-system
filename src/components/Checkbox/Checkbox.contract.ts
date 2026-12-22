/** Usage problems TypeScript cannot catch. Reported with devWarn; never thrown. */
export function getCheckboxIssues(props: {
  label?: unknown
  checked?: unknown
  onChange?: unknown
  readOnly?: unknown
}) {
  const issues: string[] = []
  if (typeof props.label !== 'string' || !props.label.trim()) {
    issues.push('needs a visible label, such as <Checkbox label="Remember me" />.')
  }
  if (props.checked !== undefined && typeof props.onChange !== 'function' && !props.readOnly) {
    issues.push('checked without onChange makes a read-only checkbox. Pass onChange, or use defaultChecked for an uncontrolled one.')
  }
  return issues
}
