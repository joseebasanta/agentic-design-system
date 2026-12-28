export const popoverSides = ['top', 'bottom', 'start', 'end'] as const
export const popoverAligns = ['start', 'center', 'end'] as const

const missing = (value: unknown) => value == null || value === false || value === ''
const blank = (value: unknown) => typeof value !== 'string' || !value.trim()
const known = (value: unknown, values: readonly unknown[]) => values.includes(value)

/** Usage problems TypeScript cannot catch, or that untyped code hits. Reported with devWarn; never thrown. */
export function getPopoverIssues(props: {
  open?: unknown; onOpenChange?: unknown; anchor?: unknown; title?: unknown; 'aria-label'?: unknown
  side?: unknown; align?: unknown; size?: unknown; onDismiss?: unknown; dismissButton?: unknown; dismissLabel?: unknown
}) {
  const issues: string[] = []
  if (props.open === undefined) {
    issues.push('needs open and onOpenChange, such as <Popover open={open} onOpenChange={setOpen}>.')
  } else if (typeof props.onOpenChange !== 'function') {
    issues.push('needs onOpenChange. Without it, Escape and the close button cannot close it.')
  }
  if (missing(props.anchor)) issues.push('needs an anchor: a ref to the button it belongs to.')
  if (blank(props.title) && blank(props['aria-label'])) {
    issues.push('needs a title as text, such as title="Share this board", or an aria-label. It is the name screen readers say.')
  }
  if (props.side !== undefined && !known(props.side, popoverSides)) {
    issues.push(`side "${String(props.side)}" is not supported and renders as bottom. Use ${popoverSides.join(', ')}. For left and right, use start and end.`)
  }
  if (props.align !== undefined && !known(props.align, popoverAligns)) {
    issues.push(`align "${String(props.align)}" is not supported and renders as start. Use ${popoverAligns.join(', ')}.`)
  }
  if (props.size !== undefined) issues.push('size is ignored. The popover is 320 px wide. Another width is style={{ inlineSize: 372 }}.')
  if (props.onDismiss !== undefined) issues.push('onDismiss is ignored. The close button runs onOpenChange(false).')
  if (props.dismissButton === false && props.dismissLabel !== undefined) issues.push('dismissLabel is ignored because dismissButton is false.')
  return issues
}

/** Checked once the popover is open. */
export function getPopoverContentIssues({ hasAction, dismissOnOutsideClick }: { hasAction: boolean; dismissOnOutsideClick: boolean }) {
  return hasAction || dismissOnOutsideClick ? [] : [
    'needs a button that closes it, because a click outside does not. A phone has no Escape key.',
  ]
}

/** Checked when people opened it with the anchor. A tour step that opens by itself does not need these. */
export function getPopoverAnchorIssues(anchor: { hasAttribute: (name: string) => boolean }) {
  const lost = ['aria-haspopup', 'aria-expanded'].filter((name) => !anchor.hasAttribute(name))
  return lost.length === 0 ? [] : [
    `needs ${lost.join(' and ')} on its button, so screen readers say that it opens something: <Button ref={button} aria-haspopup="dialog" aria-expanded={open}>.`,
  ]
}

export function getPopoverFooterIssues(props: { children?: unknown; leadingContent?: unknown; fullWidth?: unknown }, inside: boolean) {
  const issues: string[] = []
  if (missing(props.children)) issues.push('needs its buttons as children. Leave the footer out when there is nothing to do.')
  if (props.fullWidth === true && !missing(props.leadingContent)) {
    issues.push('fullWidth is ignored because leadingContent is set. The buttons sit at the end next to it.')
  }
  if (!inside) issues.push('must be the footer of a Popover: <Popover footer={<PopoverFooter>…</PopoverFooter>}>.')
  return issues
}
