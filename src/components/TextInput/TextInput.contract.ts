/** Usage problems TypeScript cannot catch. Reported with devWarn; never thrown. */
export function getTextInputIssues(props: {
  label?: unknown
  placeholder?: unknown
  error?: unknown
  hint?: unknown
  required?: boolean
  sublabel?: unknown
}) {
  const issues: string[] = []
  if (typeof props.label !== 'string' || !props.label.trim()) {
    issues.push('needs a visible label, such as <TextInput label="Email" />. A placeholder is not a label.')
  }
  if (typeof props.placeholder === 'string' && props.placeholder.trim() && props.placeholder === props.label) {
    issues.push('placeholder repeats the label. Use it for an example value, such as "name@company.com", or omit it.')
  }
  if (props.error !== undefined && (typeof props.error !== 'string' || !props.error.trim())) {
    issues.push('error must be a nonempty message that says how to fix the value. Omit it when the value is valid.')
  }
  if (props.required && typeof props.sublabel === 'string' && /optional/i.test(props.sublabel)) {
    issues.push('is required but its sublabel says "optional".')
  }
  return issues
}
