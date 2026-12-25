export const compactButtonAppearances = ['neutral', 'inverse'] as const
export const compactButtonVisualStyles = ['ghost', 'stroke', 'raised'] as const
export const compactButtonSizes = ['large', 'medium'] as const

/** Usage problems TypeScript cannot catch, or that untyped code hits. Reported with devWarn; never thrown. */
export function getCompactButtonIssues(props: {
  'aria-label'?: unknown
  icon?: unknown
  appearance?: string
  visualStyle?: string
  size?: string
  children?: unknown
  active?: unknown
  loading?: unknown
  href?: unknown
}) {
  const issues: string[] = []
  const name = props['aria-label']
  if (typeof name !== 'string' || !name.trim()) {
    issues.push('needs a nonempty aria-label naming the action and its object, such as "Remove brief.pdf".')
  }
  if (props.icon == null || props.icon === false) {
    issues.push('needs an icon, for example <Icon name="close-line" />.')
  }
  if (props.children != null) {
    issues.push('children are ignored because it only shows an icon. Use Button for a visible label.')
  }
  if (props.appearance !== undefined && !(compactButtonAppearances as readonly string[]).includes(props.appearance)) {
    issues.push(`appearance="${props.appearance}" is not supported and renders as neutral. Use ${compactButtonAppearances.join(' or ')}. Figma's Modifiable style is appearance="inverse".`)
  }
  if (props.visualStyle !== undefined && !(compactButtonVisualStyles as readonly string[]).includes(props.visualStyle)) {
    issues.push(`visualStyle="${props.visualStyle}" is not supported and renders as ghost. Use ${compactButtonVisualStyles.join(', ')}. Figma's White style is visualStyle="raised".`)
  } else if (props.appearance === 'inverse' && props.visualStyle !== undefined && props.visualStyle !== 'ghost') {
    issues.push(`appearance="inverse" only has the ghost style, so visualStyle="${props.visualStyle}" is ignored.`)
  }
  if (props.size !== undefined && !(compactButtonSizes as readonly string[]).includes(props.size)) {
    issues.push(`size="${props.size}" is not supported and renders as large (24 px). Use ${compactButtonSizes.join(' or ')}, or IconButton from 28 px up.`)
  }
  if (props.active !== undefined) {
    issues.push('active is ignored. Set aria-expanded when it opens something, or aria-pressed when it turns something on; the active look follows.')
  }
  if (props.loading !== undefined) {
    issues.push('loading is ignored. Use IconButton for an action that takes time.')
  }
  if (props.href !== undefined) {
    issues.push('href is ignored because CompactButton is always a button. Use LinkButton href to navigate.')
  }
  return issues
}
