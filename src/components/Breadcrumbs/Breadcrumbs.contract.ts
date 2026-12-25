export const breadcrumbsDividers = ['arrow', 'slash', 'dot'] as const

const missing = (value: unknown) => value == null || value === false || value === ''

/** Usage problems TypeScript cannot catch, or that untyped code hits. Reported with devWarn; never thrown. */
export function getBreadcrumbsIssues(props: { divider?: string }, items: number) {
  const issues: string[] = []
  if (items === 0) {
    issues.push('needs BreadcrumbItem children, from the top level to the current page. Leave it out on a top-level page.')
  }
  if (props.divider !== undefined && !(breadcrumbsDividers as readonly string[]).includes(props.divider)) {
    issues.push(`divider="${props.divider}" is not supported and renders as arrow. Use ${breadcrumbsDividers.join(', ')}.`)
  }
  return issues
}

/** Same as above, for one level. */
export function getBreadcrumbItemIssues(props: {
  children?: unknown
  href?: unknown
  onClick?: unknown
  leadingIcon?: unknown
  iconOnly?: boolean
}, inside: boolean) {
  const issues: string[] = []
  if (typeof props.children !== 'string' || !props.children.trim()) {
    issues.push('needs the page name as text, such as <BreadcrumbItem href="/blog">Blog</BreadcrumbItem>. With iconOnly, screen readers still read it.')
  }
  if (props.href !== undefined && (typeof props.href !== 'string' || !props.href.trim() || props.href.trim() === '#')) {
    issues.push('href must be a real destination. Leave it out for the current page.')
  }
  if (props.href === undefined && props.onClick) {
    issues.push('onClick without href cannot be reached with the keyboard. Pass href; set AdsProvider linkComponent for client-side routing.')
  }
  if (props.iconOnly && missing(props.leadingIcon)) {
    issues.push('iconOnly needs a leadingIcon. The text shows instead.')
  }
  if (!inside) {
    issues.push('must be inside Breadcrumbs, which adds the list and the dividers.')
  }
  return issues
}
