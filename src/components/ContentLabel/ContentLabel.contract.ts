export const contentLabelSizes = ['medium', 'large'] as const
export const headingLevels = [2, 3, 4, 5, 6] as const

export const present = (value: unknown) => value != null && value !== false && value !== ''

interface ContentIssueProps {
  children?: unknown
  leadingIcon?: unknown
  media?: unknown
  headingLevel?: unknown
  onClick?: unknown
}

function contentIssues(props: ContentIssueProps) {
  const issues: string[] = []
  if (typeof props.children !== 'string' || !props.children.trim()) {
    issues.push('needs a title as children, such as "Change password". Put longer text in description.')
  }
  if (present(props.leadingIcon) && present(props.media)) {
    issues.push('shows media and ignores leadingIcon. Pass one of them.')
  }
  if (props.headingLevel !== undefined && !(headingLevels as readonly unknown[]).includes(props.headingLevel)) {
    issues.push(`headingLevel={${String(props.headingLevel)}} is not supported, so the title is not a heading. Use a number from 2 to 6.`)
  }
  if (props.onClick) issues.push('is not a button, so onClick only works with a mouse. Put a Button in the row, or use CheckboxCard to choose.')
  return issues
}

/** Usage problems TypeScript cannot catch. Reported with devWarn; never thrown. */
export function getContentLabelIssues(props: ContentIssueProps & { size?: unknown }) {
  const issues = contentIssues(props)
  if (props.size !== undefined && !(contentLabelSizes as readonly unknown[]).includes(props.size)) {
    issues.push(`size="${String(props.size)}" is not supported and renders as medium. Use ${contentLabelSizes.join(' or ')}.`)
  }
  return issues
}

/** Usage problems TypeScript cannot catch. Reported with devWarn; never thrown. */
export function getContentCardIssues(props: ContentIssueProps & { dismissLabel?: unknown; onDismiss?: unknown; actions?: unknown }) {
  const issues = contentIssues(props)
  if (props.dismissLabel !== undefined && !props.onDismiss) issues.push('has a dismissLabel but no onDismiss, so there is no close button.')
  if (props.actions !== undefined) issues.push('has no actions. Use ContentLabel in your own card for a row with buttons.')
  return issues
}
