const missing = (value: unknown) => value == null || value === false || value === ''
const blank = (value: unknown) => typeof value !== 'string' || !value.trim()
const outside = 'must be inside Dropdown.'

/** Usage problems TypeScript cannot catch, or that untyped code hits. Reported with devWarn; never thrown. */
export function getDropdownIssues(props: { open?: unknown; onOpenChange?: unknown; anchor?: unknown; trigger?: unknown }) {
  const issues: string[] = []
  if (props.open === undefined) issues.push('needs open and onOpenChange, such as <Dropdown open={open} onOpenChange={setOpen} anchor={button}>.')
  else if (typeof props.onOpenChange !== 'function') issues.push('needs onOpenChange. Without it, Escape and a click outside cannot close the menu.')
  if (missing(props.anchor)) issues.push('needs an anchor: a ref to the button that opens it. Without one, it opens in the middle of the window.')
  if (props.trigger !== undefined) issues.push('trigger is ignored. Render the button yourself, and pass its ref as anchor.')
  return issues
}

/** Checked once the menu is open, because the button belongs to the product. */
export function getDropdownAnchorIssues(anchor: { hasAttribute: (name: string) => boolean }) {
  const lost = ['aria-haspopup', 'aria-expanded'].filter((name) => !anchor.hasAttribute(name))
  return lost.length === 0 ? [] : [
    `needs ${lost.join(' and ')} on its button, so screen readers say that it opens a menu: <Button ref={button} aria-haspopup="menu" aria-expanded={open}>.`,
  ]
}

export function getDropdownSearchIssues(props: { label?: unknown }, inside: boolean) {
  const issues: string[] = []
  if (blank(props.label)) issues.push('needs a label that says what people can find, such as label="Search people".')
  if (!inside) issues.push('must be the search of a Dropdown: <Dropdown search={<DropdownSearch … />}>.')
  return issues
}

export function getDropdownGroupIssues(props: { title?: unknown; 'aria-label'?: unknown; actions?: unknown }, inside: boolean) {
  const issues: string[] = []
  if (props.actions !== undefined) issues.push('actions is ignored. A menu can only hold items.')
  if (!inside) issues.push(outside)
  return issues
}

export function getDropdownItemIssues(props: {
  children?: unknown
  href?: unknown
  onClick?: unknown
  checked?: unknown
  onCheckedChange?: unknown
  leadingIcon?: unknown
  media?: unknown
  shortcut?: unknown
  actionLabel?: unknown
  onSelect?: unknown
  size?: unknown
}, inside: boolean) {
  const issues: string[] = []
  if (blank(props.children)) issues.push('needs its label as text, such as <DropdownItem href="/settings">Settings</DropdownItem>.')
  if (props.checked !== undefined) {
    if (props.href !== undefined) issues.push('href is ignored because checked is set. An item goes somewhere or is on or off, not both.')
    if (typeof props.onCheckedChange !== 'function') issues.push('needs onCheckedChange, because checked is set.')
    if (!missing(props.actionLabel)) issues.push('actionLabel is ignored because checked is set.')
  } else if (props.onCheckedChange !== undefined) {
    issues.push('needs checked, true or false, because onCheckedChange is set.')
  } else if (props.href === undefined && typeof props.onClick !== 'function') {
    issues.push('needs href or onClick. Every row does something; put plain text in the footer of Dropdown.')
  }
  if (!missing(props.leadingIcon) && !missing(props.media)) issues.push('shows media and not leadingIcon. Pass one of them.')
  if (props.onSelect !== undefined) issues.push('onSelect is ignored. Use onClick.')
  if (props.size !== undefined) issues.push('size is ignored. An item with a description is taller.')
  if (!inside) issues.push(outside)
  return issues
}
