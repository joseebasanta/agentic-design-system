export const activityFeedItemStatuses = ['neutral', 'information', 'success', 'warning', 'error', 'feature'] as const
export const activityFeedStatuses = ['success', 'warning', 'pending', 'error'] as const

const missing = (value: unknown) => value == null || value === false || value === ''
const noText = (value: unknown) => typeof value !== 'string' || !value.trim()

/** Usage problems TypeScript cannot catch, or that untyped code hits. Reported with devWarn; never thrown. */
export function getActivityFeedIssues(count: number) {
  return count === 0
    ? ['has no activity. Show a sentence such as "No activity yet." instead of an empty list.']
    : []
}

export function getActivityFeedItemIssues(props: {
  title?: unknown
  time?: unknown
  dateTime?: string
  avatar?: unknown
  icon?: unknown
  status?: string
}) {
  const issues: string[] = []
  if (missing(props.title)) {
    issues.push('needs a title that says who did what, such as <><strong>Wei Chen</strong> uploaded <strong>Q2 report</strong></>.')
  }
  if (noText(props.time)) {
    issues.push('needs a time people can read, such as "4 min ago" or "21 Mar 2026, 3:12".')
  }
  if (props.dateTime !== undefined && Number.isNaN(Date.parse(props.dateTime))) {
    issues.push(`dateTime="${props.dateTime}" is not a date computers can read. Use ISO 8601, such as "2026-03-21T03:12Z", and put the readable text in time.`)
  }
  if (missing(props.avatar) && missing(props.icon)) {
    issues.push('needs an avatar (a person) or an icon (a system, a team or an agent), so every row lines up.')
  }
  if (!missing(props.avatar) && !missing(props.icon)) {
    issues.push('icon is ignored because avatar is set. Use one of them.')
  }
  if (props.status !== undefined && !(activityFeedItemStatuses as readonly string[]).includes(props.status)) {
    issues.push(`status="${props.status}" is not supported and renders as neutral. Use ${activityFeedItemStatuses.join(', ')}.`)
  } else if (props.status !== undefined && props.status !== 'neutral' && missing(props.icon)) {
    issues.push('status only colors the icon, so it does nothing here. Use ActivityFeedStatus to show a result.')
  }
  return issues
}

export function getActivityFeedFileIssues(props: {
  children?: unknown
  href?: string
  onClick?: unknown
  downloadLabel?: string
}) {
  const issues: string[] = []
  if (noText(props.children)) issues.push('needs the file name, such as "apex-report.pdf".')
  if (props.downloadLabel !== undefined && props.href === undefined && !props.onClick) {
    issues.push('downloadLabel is ignored because there is no download button. Add href or onClick.')
  }
  return issues
}

export function getActivityFeedCommentIssues(props: { children?: unknown }) {
  return missing(props.children) ? ['needs the text of the comment.'] : []
}

export function getActivityFeedStatusIssues(props: { children?: unknown; status?: string }) {
  const issues: string[] = []
  if (noText(props.children)) issues.push('needs text that says the result, such as "12 tasks completed".')
  if (!(activityFeedStatuses as readonly string[]).includes(props.status ?? '')) {
    issues.push(`status="${props.status}" is not supported and renders as pending. Use ${activityFeedStatuses.join(', ')}.`)
  }
  return issues
}

export function getActivityFeedFilterIssues(props: { children?: unknown; 'aria-pressed'?: unknown; onClick?: unknown }) {
  const issues: string[] = []
  if (noText(props.children)) issues.push('needs a text label, such as "Files".')
  if (typeof props['aria-pressed'] !== 'boolean') {
    issues.push('needs aria-pressed={true} or {false}. It is the selected look and what screen readers announce.')
  }
  if (!props.onClick) issues.push('needs onClick, which shows the matching activity.')
  return issues
}
