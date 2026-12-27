const missing = (value: unknown) => value == null || value === false || value === ''
const blank = (value: unknown) => typeof value !== 'string' || !value.trim()

/** Usage problems TypeScript cannot catch, or that untyped code hits. Reported with devWarn; never thrown. */
export function getCommandMenuIssues(props: { inline?: unknown; open?: unknown; onOpenChange?: unknown }) {
  const issues: string[] = []
  if (!props.inline && props.open === undefined) {
    issues.push('needs open and onOpenChange, such as <CommandMenu open={open} onOpenChange={setOpen}>. To show it in the page, use inline.')
  } else if (!props.inline && typeof props.onOpenChange !== 'function') {
    issues.push('needs onOpenChange. Without it, Escape, the close button and choosing an item cannot close the menu.')
  }
  if (props.inline && props.open !== undefined) {
    issues.push('open is ignored with inline, because the menu is always visible in the page.')
  }
  return issues
}

const outside = 'must be inside CommandMenu, which connects the search field, the results and the keyboard.'

export function getCommandMenuInputIssues(props: { label?: unknown }, inside: boolean) {
  const issues: string[] = []
  if (blank(props.label)) issues.push('needs a label that says what people can find, such as label="Search or jump to".')
  if (!inside) issues.push(outside)
  return issues
}

export function getCommandMenuGroupIssues(props: { title?: unknown; 'aria-label'?: unknown }, inside: boolean) {
  const issues: string[] = []
  if (blank(props.title) && blank(props['aria-label'])) {
    issues.push('needs a title, such as "Results (4)", or an aria-label when no title shows.')
  }
  if (!inside) issues.push(outside)
  return issues
}

export function getCommandMenuItemIssues(props: {
  children?: unknown
  href?: unknown
  onClick?: unknown
  leadingIcon?: unknown
  media?: unknown
  disabled?: unknown
  onSelect?: unknown
}, inside: boolean) {
  const issues: string[] = []
  if (blank(props.children)) {
    issues.push('needs its label as text, such as <CommandMenuItem href="/cards">View your cards</CommandMenuItem>.')
  }
  if (props.href === undefined && props.onClick === undefined) {
    issues.push('needs href to go somewhere, or onClick to do something.')
  }
  if (props.onSelect !== undefined) issues.push('onSelect is ignored. Use onClick; it also runs with Enter.')
  if (!missing(props.leadingIcon) && !missing(props.media)) {
    issues.push('leadingIcon is ignored because media is set. Use one of them.')
  }
  if (props.disabled) {
    issues.push('a disabled item is not shown. Leave out what people cannot do right now.')
  }
  if (!inside) issues.push('must be inside CommandMenuGroup, which names the list it belongs to.')
  return issues
}
