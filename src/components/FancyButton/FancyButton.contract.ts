export const fancyButtonAppearances = ['primary', 'neutral', 'error', 'basic'] as const
export const fancyButtonSizes = ['medium', 'small', 'x-small'] as const

/** Usage problems TypeScript cannot catch, or that untyped code hits. Reported with devWarn; never thrown. */
export function getFancyButtonIssues(props: {
  children?: unknown
  appearance?: string
  size?: string
  loading?: boolean
  loadingMessage?: string
  href?: unknown
  visualStyle?: unknown
}) {
  const issues: string[] = []
  if (props.children == null || typeof props.children === 'boolean' || (typeof props.children === 'string' && !props.children.trim())) {
    issues.push('needs a visible label as children. For an icon-only action use IconButton with aria-label.')
  }
  if (props.loading && props.loadingMessage === undefined) {
    issues.push('loading without loadingMessage announces a generic "Action in progress." Pass a specific message such as "Verifying your code."')
  }
  if (props.appearance !== undefined && !(fancyButtonAppearances as readonly string[]).includes(props.appearance)) {
    issues.push(`appearance="${props.appearance}" is not supported and renders as primary. Use ${fancyButtonAppearances.join(', ')}. Figma's Destructive type is appearance="error".`)
  }
  if (props.size !== undefined && !(fancyButtonSizes as readonly string[]).includes(props.size)) {
    issues.push(`size="${props.size}" is not supported and renders as medium. Use ${fancyButtonSizes.join(', ')}, or Button for 2x-small.`)
  }
  if (props.visualStyle !== undefined) {
    issues.push('visualStyle is not supported and is ignored. Use appearance="basic" for a supporting action, or Button for stroke, lighter and ghost.')
  }
  if (props.href !== undefined) {
    issues.push('href is ignored because FancyButton is always a button. Use LinkButton href to navigate.')
  }
  return issues
}
