export const buttonGroupSizes = ['small', 'x-small', '2x-small'] as const

const missing = (value: unknown) => value == null || value === false || value === ''
const blank = (value: unknown) => typeof value !== 'string' || !value.trim()

/** Usage problems TypeScript cannot catch, or that untyped code hits. Reported with devWarn; never thrown. */
export function getButtonGroupIssues(props: { 'aria-label'?: unknown; 'aria-labelledby'?: unknown; size?: string }, items: number) {
  const issues: string[] = []
  if (blank(props['aria-label']) && blank(props['aria-labelledby'])) {
    issues.push('needs an aria-label that says what the buttons are for, such as "Time range", or aria-labelledby with the id of a visible heading.')
  }
  if (props.size !== undefined && !(buttonGroupSizes as readonly string[]).includes(props.size)) {
    issues.push(`size="${props.size}" is not supported and renders as small (36 px). Use ${buttonGroupSizes.join(', ')}.`)
  }
  if (items === 0) issues.push('needs ButtonGroupItem children. For one button, use Button.')
  return issues
}

/** Same as above, for one button. */
export function getButtonGroupItemIssues(props: {
  children?: unknown
  leadingIcon?: unknown
  trailingIcon?: unknown
  iconOnly?: boolean
  size?: unknown
  href?: unknown
  active?: unknown
  selected?: unknown
  loading?: unknown
}, inside: boolean) {
  const issues: string[] = []
  if (blank(props.children)) {
    issues.push('needs its label as text, such as <ButtonGroupItem onClick={…}>List view</ButtonGroupItem>. With iconOnly, screen readers still read it.')
  }
  if (props.iconOnly && missing(props.leadingIcon)) {
    issues.push('iconOnly needs a leadingIcon. The text shows instead.')
  } else if (props.iconOnly && !missing(props.trailingIcon)) {
    issues.push('iconOnly shows only leadingIcon, so trailingIcon is ignored.')
  }
  if (props.size !== undefined) {
    issues.push('size is ignored. Set it on ButtonGroup, so all buttons match.')
  }
  if (props.active !== undefined || props.selected !== undefined) {
    issues.push('active and selected are ignored. Set aria-pressed when it turns something on, or aria-expanded when it opens something; the active look follows.')
  }
  if (props.loading !== undefined) {
    issues.push('loading is ignored. Use Button for an action that takes time.')
  }
  if (props.href !== undefined) {
    issues.push('href is ignored because it is always a button. Use LinkButton href to navigate.')
  }
  if (!inside) {
    issues.push('must be inside ButtonGroup, which sets the size and draws the border.')
  }
  return issues
}
