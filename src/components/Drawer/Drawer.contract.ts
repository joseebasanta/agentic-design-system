const missing = (value: unknown) => value == null || value === false || value === ''
const blank = (value: unknown) => typeof value !== 'string' || !value.trim()

/** Usage problems TypeScript cannot catch, or that untyped code hits. Reported with devWarn; never thrown. */
export function getDrawerIssues(props: { open?: unknown; onOpenChange?: unknown; side?: unknown }) {
  const issues: string[] = []
  if (props.open === undefined) {
    issues.push('needs open and onOpenChange, such as <Drawer open={open} onOpenChange={setOpen}>.')
  } else if (typeof props.onOpenChange !== 'function') {
    issues.push('needs onOpenChange. Without it, Escape, the close button and a click outside cannot close the drawer.')
  }
  if (props.side !== undefined) issues.push('side is ignored. The drawer always opens at the end of the line: on the right in English.')
  return issues
}

/** Checked once the drawer is open, because its name comes from a child. */
export function getDrawerNameIssues(named: boolean) {
  return named ? [] : ['needs a name. Put a DrawerHeader with a title first, or add an aria-label.']
}

const outside = 'must be inside Drawer.'

export function getDrawerHeaderIssues(props: { title?: unknown; onDismiss?: unknown }, inside: boolean) {
  const issues: string[] = []
  if (blank(props.title)) issues.push('needs a title as text, such as title="Edit profile". It is also the name of the drawer.')
  if (props.onDismiss !== undefined) issues.push('onDismiss is ignored. The close button runs onOpenChange(false) on Drawer.')
  if (!inside) issues.push(outside)
  return issues
}

export function getDrawerFooterIssues(props: { children?: unknown; leadingContent?: unknown; fullWidth?: unknown }, inside: boolean) {
  const issues: string[] = []
  if (missing(props.children)) issues.push('needs its buttons as children. Leave the footer out when there is nothing to do.')
  if (props.fullWidth === true && !missing(props.leadingContent)) {
    issues.push('fullWidth is ignored because leadingContent is set. The buttons sit at the end next to it.')
  }
  if (!inside) issues.push(outside)
  return issues
}

export function getDrawerBodyIssues(inside: boolean) {
  return inside ? [] : [outside]
}
