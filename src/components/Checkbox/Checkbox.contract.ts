export const checkboxControlPositions = ['start', 'end'] as const

interface SharedProps { label?: unknown; checked?: unknown; onChange?: unknown; readOnly?: unknown }

function getSharedIssues(props: SharedProps, name: string) {
  const issues: string[] = []
  if (typeof props.label !== 'string' || !props.label.trim()) {
    issues.push(`needs a visible label, such as <${name} label="Remember me" />.`)
  }
  if (props.checked !== undefined && typeof props.onChange !== 'function' && !props.readOnly) {
    issues.push('checked without onChange makes a read-only checkbox. Pass onChange, or use defaultChecked for an uncontrolled one.')
  }
  return issues
}

/** Usage problems TypeScript cannot catch. Reported with devWarn; never thrown. */
export function getCheckboxIssues(props: SharedProps & { controlPosition?: string }) {
  const issues = getSharedIssues(props, 'Checkbox')
  if (props.controlPosition !== undefined && !(checkboxControlPositions as readonly string[]).includes(props.controlPosition)) {
    issues.push(`controlPosition="${props.controlPosition}" is not supported and renders as start. Use start or end.`)
  }
  return issues
}

/** Same as above, for the card. */
export function getCheckboxCardIssues(props: SharedProps & {
  leadingIcon?: unknown
  media?: unknown
  actions?: unknown
  indeterminate?: unknown
  controlPosition?: unknown
}) {
  const issues = getSharedIssues(props, 'CheckboxCard')
  if (props.leadingIcon && props.media) {
    issues.push('shows one picture. media is used and leadingIcon is ignored.')
  }
  if (props.actions !== undefined) {
    issues.push('actions is ignored because the whole card is one click target. Put the link outside the card, or use Checkbox.')
  }
  if (props.indeterminate !== undefined) {
    issues.push('indeterminate is ignored. Use Checkbox for a "select all" above the cards.')
  }
  if (props.controlPosition !== undefined) {
    issues.push('controlPosition is ignored because the box is always at the end of the card.')
  }
  return issues
}
