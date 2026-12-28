const missing = (value: unknown) => value == null || value === false || value === ''
const blank = (value: unknown) => typeof value !== 'string' || !value.trim()
const outside = 'must be inside FilterPanel.'

/** Usage problems TypeScript cannot catch, or that untyped code hits. Reported with devWarn; never thrown. */
export function getFilterPanelIssues(props: {
  'aria-label'?: unknown
  items?: unknown
  section?: unknown
  onSectionChange?: unknown
  inline?: unknown
  open?: unknown
  onOpenChange?: unknown
  onSubmit?: unknown
}) {
  const issues: string[] = []
  if (blank(props['aria-label'])) issues.push('needs an aria-label that says what it filters, such as aria-label="Filter transactions".')
  if (missing(props.items)) issues.push('needs items: one FilterItem for each FilterSection.')
  if (props.section === undefined || typeof props.onSectionChange !== 'function') {
    issues.push('needs section and onSectionChange, such as section={section} onSectionChange={setSection}.')
  }
  if (props.inline) {
    if (props.open !== undefined) issues.push('open is ignored with inline, because the panel is always visible in the page.')
  } else if (props.open === undefined) {
    issues.push('needs open and onOpenChange, such as <FilterPanel open={open} onOpenChange={setOpen}>. To show it in the page, use inline.')
  } else if (typeof props.onOpenChange !== 'function') {
    issues.push('needs onOpenChange. Without it, Escape and a click outside cannot close the panel.')
  }
  if (props.onSubmit !== undefined) issues.push('onSubmit is ignored. Use onApply.')
  return issues
}

/** Checked once the panel is visible: every item shows a section, and one of them is on. */
export function getFilterSectionIssues(section: unknown, items: string[], sections: string[]) {
  const issues: string[] = []
  if (items.length > 0 && !items.some((value) => value === section)) {
    issues.push(`section="${String(section)}" is none of the items: ${items.join(', ')}. The keyboard cannot reach the list.`)
  }
  const lost = items.filter((value) => !sections.includes(value))
  if (lost.length > 0) issues.push(`has no FilterSection for ${lost.join(', ')}.`)
  return issues
}

export function getFilterItemIssues(props: {
  children?: unknown
  value?: unknown
  active?: unknown
  href?: unknown
}, inside: boolean) {
  const issues: string[] = []
  if (blank(props.children)) issues.push('needs its label as text, such as <FilterItem value="date">Date</FilterItem>.')
  if (blank(props.value)) issues.push('needs a value: the same as its FilterSection, such as value="date".')
  if (props.active !== undefined) issues.push('active is ignored. The section of FilterPanel says which one is on.')
  if (props.href !== undefined) issues.push('href is ignored. An item shows its FilterSection.')
  if (!inside) issues.push(outside)
  return issues
}

export function getFilterSectionPartIssues(props: { title?: unknown; value?: unknown }, inside: boolean) {
  const issues: string[] = []
  if (blank(props.title)) issues.push('needs a title, such as title="Customers".')
  if (blank(props.value)) issues.push('needs a value: the same as its FilterItem, such as value="customers".')
  if (!inside) issues.push(outside)
  return issues
}

export function getFilterGroupIssues(inside: boolean) {
  return inside ? [] : ['must be inside FilterSection.']
}
