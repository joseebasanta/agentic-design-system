export const tagVisualStyles = ['stroke', 'lighter'] as const

const blank = (value: unknown) => typeof value !== 'string' || !value.trim()
const given = (value: unknown) => value != null && value !== false

/** Usage problems TypeScript cannot catch, or that untyped code hits. Reported with devWarn; never thrown. */
export function getTagIssues(props: {
  children?: unknown
  visualStyle?: string
  leadingIcon?: unknown
  media?: unknown
  disabled?: unknown
  onDismiss?: unknown
  dismissLabel?: unknown
  onClick?: unknown
  href?: unknown
  'aria-pressed'?: unknown
  active?: unknown
  selected?: unknown
}) {
  const issues: string[] = []
  if (blank(props.children)) {
    issues.push('needs its label as text, such as <Tag>Design</Tag>. The label is also the name of the "x" button.')
  }
  if (props.visualStyle !== undefined && !(tagVisualStyles as readonly string[]).includes(props.visualStyle)) {
    issues.push(`visualStyle="${props.visualStyle}" is not supported and renders as stroke. Use ${tagVisualStyles.join(' or ')}.`)
  }
  if (given(props.leadingIcon) && given(props.media)) {
    issues.push('use leadingIcon or media, not both. Only media shows.')
  }
  if (props.onDismiss && (props.onClick || props.href !== undefined)) {
    issues.push('does one thing. With onDismiss, onClick and href are ignored, because a button cannot be inside a button or a link.')
  } else if (props.onClick && props.href !== undefined) {
    issues.push('has href and onClick, so it is a link. For a button, leave href out.')
  }
  if (props.disabled && props.href !== undefined && !props.onDismiss) {
    issues.push('a disabled tag is not a link. It renders as text.')
  }
  if (props.dismissLabel !== undefined && !props.onDismiss) {
    issues.push('dismissLabel does nothing without onDismiss.')
  }
  if (props['aria-pressed'] !== undefined && (!props.onClick || props.href !== undefined || props.onDismiss)) {
    issues.push('aria-pressed is ignored without onClick. Only a button can be on or off.')
  }
  if (props.active !== undefined || props.selected !== undefined) {
    issues.push('active and selected are ignored. Set aria-pressed when the tag turns a filter on, or aria-current="page" on a link; the active look follows.')
  }
  return issues
}

/** Same as above, for the list. */
export function getTagGroupIssues(props: { 'aria-label'?: unknown; 'aria-labelledby'?: unknown }) {
  return blank(props['aria-label']) && blank(props['aria-labelledby'])
    ? ['needs an aria-label that says what the tags are, such as "Topics", or aria-labelledby with the id of a visible heading.']
    : []
}
