export const modalStatuses = ['error', 'warning', 'success', 'information'] as const
export const statusModalAligns = ['start', 'center'] as const

const missing = (value: unknown) => value == null || value === false || value === ''
const blank = (value: unknown) => typeof value !== 'string' || !value.trim()
const known = (value: unknown, values: readonly unknown[]) => values.includes(value)
const outside = 'must be inside Modal or StatusModal.'

function openIssues(name: string, props: { open?: unknown; onOpenChange?: unknown; size?: unknown }) {
  const issues: string[] = []
  if (props.open === undefined) {
    issues.push(`needs open and onOpenChange, such as <${name} open={open} onOpenChange={setOpen}>.`)
  } else if (typeof props.onOpenChange !== 'function') {
    issues.push('needs onOpenChange. Without it, Escape and the close button cannot close the modal.')
  }
  if (props.size !== undefined) issues.push('size is ignored. The modal is 440 px wide. Another width is style={{ inlineSize: 480 }}.')
  return issues
}

/** Usage problems TypeScript cannot catch, or that untyped code hits. Reported with devWarn; never thrown. */
export function getModalIssues(props: { open?: unknown; onOpenChange?: unknown; size?: unknown }) {
  return openIssues('Modal', props)
}

/** Checked once the modal is open, because its name comes from a child. */
export function getModalContentIssues({ named, hasAction }: { named: boolean; hasAction: boolean }) {
  const issues: string[] = []
  if (!named) issues.push('needs a name. Put a ModalHeader with a title first, or add an aria-label.')
  if (!hasAction) issues.push('needs a button that closes it. A ModalHeader has one. A phone has no Escape key.')
  return issues
}

export function getModalHeaderIssues(props: { title?: unknown; status?: unknown; leadingIcon?: unknown; onDismiss?: unknown }, inside: boolean) {
  const issues: string[] = []
  if (blank(props.title)) issues.push('needs a title as text, such as title="Edit profile". It is also the name of the modal.')
  if (props.status !== undefined && !known(props.status, modalStatuses)) {
    issues.push(`status "${String(props.status)}" is not supported and renders without a status. Use ${modalStatuses.join(', ')}.`)
  } else if (props.status !== undefined && !missing(props.leadingIcon)) {
    issues.push('leadingIcon is ignored because status is set. Each status has its own icon.')
  }
  if (props.onDismiss !== undefined) issues.push('onDismiss is ignored. The close button runs onOpenChange(false) on Modal.')
  if (!inside) issues.push('must be inside Modal.')
  return issues
}

export function getModalBodyIssues(inside: boolean) {
  return inside ? [] : ['must be inside Modal.']
}

export function getModalFooterIssues(props: { children?: unknown; leadingContent?: unknown; fullWidth?: unknown }, inside: boolean) {
  const issues: string[] = []
  if (missing(props.children)) issues.push('needs its buttons as children. Leave the footer out when there is nothing to do.')
  if (props.fullWidth === true && !missing(props.leadingContent)) {
    issues.push('fullWidth is ignored because leadingContent is set. The buttons sit at the end next to it.')
  }
  if (!inside) issues.push(outside)
  return issues
}

export function getStatusModalIssues(props: { open?: unknown; onOpenChange?: unknown; size?: unknown; status?: unknown; title?: unknown; description?: unknown; align?: unknown }) {
  const issues = openIssues('StatusModal', props)
  if (!known(props.status, modalStatuses)) {
    issues.push(`status "${String(props.status)}" is not supported and renders as information. Use ${modalStatuses.join(', ')}.`)
  }
  if (blank(props.title)) issues.push('needs a title as text, such as title="Delete this project?". It is also the name of the modal.')
  if (missing(props.description)) issues.push('needs a description that says what happens next, in one or two lines.')
  if (props.align !== undefined && !known(props.align, statusModalAligns)) {
    issues.push(`align "${String(props.align)}" is not supported and renders as start. Use ${statusModalAligns.join(' or ')}.`)
  }
  return issues
}

/** Checked once the modal is open. */
export function getStatusModalContentIssues({ hasAction }: { hasAction: boolean }) {
  return hasAction ? [] : ['needs a ModalFooter with a button. There is no close button, and a phone has no Escape key.']
}
