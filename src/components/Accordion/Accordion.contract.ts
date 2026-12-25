export const accordionHeadingLevels = [2, 3, 4, 5, 6] as const
export const accordionTogglePositions = ['end', 'start'] as const

const missing = (value: unknown) => value == null || value === false || value === ''

/** Usage problems TypeScript cannot catch, or that untyped code hits. Reported with devWarn; never thrown. */
export function getAccordionIssues(props: {
  headingLevel?: number
  togglePosition?: string
  singleOpen?: boolean
}, startsOpen = 0) {
  const issues: string[] = []
  if (props.headingLevel !== undefined && !(accordionHeadingLevels as readonly number[]).includes(props.headingLevel)) {
    issues.push(`headingLevel={${props.headingLevel}} is not supported and renders as 3. Use a number from 2 to 6, one below the heading above the accordion.`)
  }
  if (props.togglePosition !== undefined && !(accordionTogglePositions as readonly string[]).includes(props.togglePosition)) {
    issues.push(`togglePosition="${props.togglePosition}" is not supported and renders as end. Use ${accordionTogglePositions.join(' or ')}. Figma's Flip Icon is togglePosition="start".`)
  }
  if (props.singleOpen && startsOpen > 1) {
    issues.push(`singleOpen allows one open section, but ${startsOpen} have defaultOpen. Keep defaultOpen on one of them.`)
  }
  return issues
}

/** Same as above, for one section. The second argument is what its Accordion sets. */
export function getAccordionItemIssues(props: {
  title?: unknown
  children?: unknown
  leadingIcon?: unknown
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: unknown
}, group: { togglePosition?: string; singleOpen?: boolean } = {}) {
  const issues: string[] = []
  if (typeof props.title !== 'string' || !props.title.trim()) {
    issues.push('needs a nonempty title that says what is inside, such as "How do I reset my password?".')
  }
  if (missing(props.children)) {
    issues.push('needs content. Leave the section out when there is nothing to open.')
  }
  if (group.togglePosition === 'start' && !missing(props.leadingIcon)) {
    issues.push('leadingIcon is ignored because togglePosition="start" puts the plus or minus in its place.')
  }
  if (props.open !== undefined && !props.onOpenChange) {
    issues.push('open without onOpenChange can never change. Add onOpenChange, or use defaultOpen.')
  }
  if (props.open !== undefined && props.defaultOpen !== undefined) {
    issues.push('defaultOpen is ignored because open is set. Use one of them.')
  }
  if (props.open !== undefined && group.singleOpen) {
    issues.push('singleOpen does not close a section that sets open. Your state decides, so close the others in onOpenChange.')
  }
  return issues
}
