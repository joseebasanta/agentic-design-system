const isWhole = (value: unknown, least: number) => typeof value === 'number' && Number.isInteger(value) && value >= least

/** Usage problems TypeScript cannot catch. Reported with devWarn; never thrown. */
export function getTextAreaIssues(props: {
  label?: unknown
  sublabel?: unknown
  placeholder?: unknown
  error?: unknown
  required?: boolean
  characterLimit?: unknown
  maxLength?: unknown
}) {
  const issues: string[] = []
  if (typeof props.label !== 'string' || !props.label.trim()) {
    issues.push('needs a visible label, such as <TextArea label="Message" />. A placeholder is not a label.')
  }
  if (typeof props.placeholder === 'string' && props.placeholder.trim() && props.placeholder === props.label) {
    issues.push('placeholder repeats the label. Use it for an example of an answer, or omit it.')
  }
  if (props.error !== undefined && (typeof props.error !== 'string' || !props.error.trim())) {
    issues.push('error must be a nonempty message that says how to fix the text. Omit it when the text is fine.')
  }
  if (props.required && typeof props.sublabel === 'string' && /optional/i.test(props.sublabel)) {
    issues.push('is required but its sublabel says "optional".')
  }
  if (props.characterLimit !== undefined && !isWhole(props.characterLimit, 1)) {
    issues.push('characterLimit must be a whole number above 0, such as characterLimit={200}.')
  }
  if (props.characterLimit !== undefined && props.maxLength !== undefined) {
    issues.push('has characterLimit and maxLength. maxLength cuts off a text that people paste, without telling them. Use only characterLimit.')
  }
  return issues
}

export function getCharacterCounterIssues(props: { count?: unknown; limit?: unknown }) {
  const issues: string[] = []
  if (!isWhole(props.count, 0)) issues.push('count must be a whole number, such as count={text.length}.')
  if (!isWhole(props.limit, 1)) issues.push('limit must be a whole number above 0, such as limit={200}.')
  return issues
}
