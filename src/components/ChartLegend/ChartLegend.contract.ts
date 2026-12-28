export const chartLegendColors = ['gray', 'light-gray', 'blue', 'orange', 'red', 'green', 'yellow', 'purple', 'sky', 'pink', 'teal'] as const
export const chartLegendDotSizes = [20, 16] as const

const empty = (value: unknown) => value == null || value === false || (typeof value === 'string' && !value.trim())

function colorIssues(color: unknown) {
  return (chartLegendColors as readonly unknown[]).includes(color)
    ? []
    : [`color="${String(color)}" is not supported and renders as gray. Use ${chartLegendColors.join(', ')}.`]
}

/** Usage problems TypeScript cannot catch. Reported with devWarn; never thrown. */
export function getChartLegendIssues(props: { 'aria-label'?: unknown; 'aria-labelledby'?: unknown }) {
  return empty(props['aria-label']) && empty(props['aria-labelledby'])
    ? ['needs a name. Pass aria-label="Budget", or aria-labelledby with the id of the title of the chart.']
    : []
}

/** Usage problems TypeScript cannot catch. Reported with devWarn; never thrown. */
export function getChartLegendItemIssues(props: { children?: unknown; color?: unknown; onClick?: unknown }) {
  const issues = colorIssues(props.color)
  if (empty(props.children)) issues.push('needs the name of the series as children, such as "Income". The color alone says nothing.')
  if (props.onClick) issues.push('is text, so onClick only works with a mouse. Use a Checkbox to show or hide a series.')
  return issues
}

/** Usage problems TypeScript cannot catch. Reported with devWarn; never thrown. */
export function getChartLegendDotIssues(props: { color?: unknown; size?: unknown }) {
  const issues = colorIssues(props.color)
  if (props.size !== undefined && !(chartLegendDotSizes as readonly unknown[]).includes(props.size)) {
    issues.push(`size={${String(props.size)}} is not supported and renders as 16. Use ${chartLegendDotSizes.join(' or ')}.`)
  }
  return issues
}
