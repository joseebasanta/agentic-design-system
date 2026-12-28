export const hintTextAppearances = ['neutral', 'error'] as const

/** Usage problems TypeScript cannot catch. Reported with devWarn; never thrown. */
export function getHintTextIssues(props: { children?: unknown; appearance?: unknown; error?: unknown }) {
  const issues: string[] = []
  const { children, appearance } = props
  if (children == null || children === false || (typeof children === 'string' && !children.trim())) {
    issues.push('is empty. Leave it out when there is nothing to say.')
  }
  if (appearance !== undefined && !(hintTextAppearances as readonly unknown[]).includes(appearance)) {
    issues.push(`appearance="${String(appearance)}" is not supported and renders as neutral. Use ${hintTextAppearances.join(' or ')}.`)
  }
  if (props.error !== undefined) {
    issues.push('has no error prop. Write the message as children and set appearance="error".')
  }
  return issues
}
