export const progressStatuses = ['information', 'success', 'warning', 'error'] as const
export const progressRoles = ['progressbar', 'meter'] as const
export const circularProgressBarSizes = [80, 72, 64, 56, 48] as const

interface CommonProps {
  value?: unknown
  max?: unknown
  status?: unknown
  valueLabel?: string
  'aria-label'?: string
  'aria-labelledby'?: string
}

const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)

function getCommonIssues({ value, max = 100, status }: CommonProps) {
  const issues: string[] = []
  if (!isNumber(max) || max <= 0) issues.push('max must be a number above 0. It uses 100 now.')
  else if (!isNumber(value) || value < 0 || value > max) {
    issues.push(`value must be a number from 0 to ${max}. It shows the nearest one. For 9 of 10, set value={9} max={10}.`)
  }
  if (status !== undefined && !(progressStatuses as readonly unknown[]).includes(status)) {
    issues.push(`status must be one of: ${progressStatuses.join(', ')}.`)
  }
  return issues
}

/** Usage problems TypeScript cannot catch, or that untyped code hits. Reported with devWarn; never thrown. */
export function getProgressBarIssues(props: CommonProps & { children?: unknown; description?: unknown; showValue?: boolean }) {
  const issues = getCommonIssues(props)
  const { children, description, status } = props
  if (!children && !props['aria-label'] && !props['aria-labelledby']) {
    issues.push('needs a name: children ("Storage"), or aria-label when no label shows.')
  }
  if (description && !children) issues.push('description only shows with a label. Set children too.')
  if ((status === 'warning' || status === 'error') && !description && !props.valueLabel) {
    issues.push(`status="${status}" changes only the color, which not everybody sees. Say it in description or valueLabel.`)
  }
  return issues
}

export function getCircularProgressBarIssues(props: CommonProps & { size?: unknown; showValue?: boolean }) {
  const issues = getCommonIssues(props)
  const { size = 80, valueLabel, showValue } = props
  if (!props['aria-label'] && !props['aria-labelledby']) {
    issues.push('needs a name: aria-labelledby with the id of the text next to it, or aria-label.')
  }
  if (!(circularProgressBarSizes as readonly unknown[]).includes(size)) {
    issues.push(`size must be one of: ${circularProgressBarSizes.join(', ')}.`)
  }
  if (size === 48 && showValue) issues.push('has no room for the number at size={48}. Write it next to the circle.')
  if (valueLabel && valueLabel.length > 5 && showValue !== false && size !== 48) {
    issues.push('valueLabel has room for 5 characters, such as "9/10".')
  }
  return issues
}
