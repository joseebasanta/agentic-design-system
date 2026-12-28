export const radioControlPositions = ['start', 'end'] as const

interface SharedProps {
  label?: unknown
  value?: unknown
  name?: unknown
  checked?: unknown
  defaultChecked?: unknown
  required?: unknown
  onChange?: unknown
  readOnly?: unknown
}

const isText = (value: unknown) => typeof value === 'string' && value.trim() !== ''

function getSharedIssues(props: SharedProps, name: string, inGroup: boolean) {
  const issues: string[] = []
  if (!isText(props.label)) issues.push(`needs a visible label, such as <${name} value="email" label="Email" />.`)
  if (!isText(props.value)) issues.push(`needs a value, such as <${name} value="email" label="Email" />. The group and the form use it.`)
  if (inGroup) {
    const ignored = (['name', 'checked', 'defaultChecked', 'required'] as const).filter((prop) => props[prop] !== undefined)
    if (ignored.length) issues.push(`${ignored.join(', ')} is ignored inside a RadioGroup. Set name, value, defaultValue and required on the group.`)
  } else {
    if (!isText(props.name)) issues.push('is alone, so people cannot change their answer. Put two or more in a RadioGroup.')
    if (props.checked !== undefined && typeof props.onChange !== 'function' && !props.readOnly) {
      issues.push('checked without onChange cannot change. Use a RadioGroup with value and onValueChange.')
    }
  }
  return issues
}

/** Usage problems TypeScript cannot catch. Reported with devWarn; never thrown. */
export function getRadioIssues(props: SharedProps & { controlPosition?: string }, inGroup = true) {
  const issues = getSharedIssues(props, 'Radio', inGroup)
  if (props.controlPosition !== undefined && !(radioControlPositions as readonly string[]).includes(props.controlPosition)) {
    issues.push(`controlPosition="${props.controlPosition}" is not supported and renders as start. Use start or end.`)
  }
  return issues
}

/** Same as above, for the card. */
export function getRadioCardIssues(props: SharedProps & {
  leadingIcon?: unknown
  media?: unknown
  actions?: unknown
  controlPosition?: unknown
}, inGroup = true) {
  const issues = getSharedIssues(props, 'RadioCard', inGroup)
  if (props.leadingIcon && props.media) issues.push('shows one picture. media is used and leadingIcon is ignored.')
  if (props.actions !== undefined) {
    issues.push('actions is ignored because the whole card is one click target. Put the link outside the card, or use Radio.')
  }
  if (props.controlPosition !== undefined) issues.push('controlPosition is ignored because the circle is always at the end of the card.')
  return issues
}

/** Same as above, for the group. */
export function getRadioGroupIssues(props: {
  label?: unknown
  'aria-label'?: unknown
  'aria-labelledby'?: unknown
  sublabel?: unknown
  error?: unknown
  required?: unknown
  value?: unknown
  defaultValue?: unknown
  onValueChange?: unknown
  onChange?: unknown
}) {
  const issues: string[] = []
  if (!isText(props.label) && !isText(props['aria-label']) && !isText(props['aria-labelledby'])) {
    issues.push('needs the question as label. If a title on the page already asks it, pass aria-labelledby or aria-label.')
  }
  if (props.error !== undefined && !isText(props.error)) {
    issues.push('error must be a message that says what to do, such as "Choose a reason". Omit it when the answer is valid.')
  }
  if (props.required && typeof props.sublabel === 'string' && /optional/i.test(props.sublabel)) {
    issues.push('is required but its sublabel says "optional".')
  }
  if (props.value !== undefined && typeof props.onValueChange !== 'function') {
    issues.push('value without onValueChange cannot change. Pass onValueChange, or use defaultValue.')
  }
  if (props.value !== undefined && props.defaultValue !== undefined) {
    issues.push('has value and defaultValue. value is used; remove defaultValue.')
  }
  if (props.onChange !== undefined) issues.push('has no onChange. Use onValueChange, which gets the value.')
  return issues
}
