/** Usage problems TypeScript cannot catch. Reported with devWarn; never thrown. */
export function getToasterIssues(props: { label?: unknown; dismissLabel?: unknown }) {
  const issues: string[] = []
  if (typeof props.label === 'string' && !props.label.trim()) {
    issues.push('label must name the message area for screen readers, such as "Notifications".')
  }
  if (typeof props.dismissLabel === 'string' && !props.dismissLabel.trim()) {
    issues.push('dismissLabel must name the close button, such as "Dismiss".')
  }
  return issues
}

/** The shortest time that leaves room to notice and read a short message. */
const minDuration = 3000
const maxToastLength = 80

export function getMessageIssues(kind: 'toast' | 'notification', title: unknown, options: {
  status?: string
  actions?: unknown
  duration?: number
}) {
  const call = kind === 'toast' ? 'toast()' : 'notify()'
  const issues: string[] = []
  if (typeof title !== 'string' || !title.trim()) {
    issues.push(`${call} needs text first, such as ${kind === 'toast' ? "toast('Changes saved.')" : "notify('Payment received')"}.`)
  } else if (kind === 'toast' && title.length > maxToastLength) {
    issues.push(`toast() is for one short line (up to ${maxToastLength} characters). Use notify(title, { description }) for more text.`)
  }
  if (options.duration !== undefined && options.duration !== Infinity) {
    if (!(options.duration >= minDuration)) {
      issues.push(`duration is in milliseconds and needs at least ${minDuration}. Omit it for the default, or pass Infinity to keep the message until it is closed.`)
    }
    if (options.status === 'error' || (options.actions !== undefined && options.actions !== null)) {
      issues.push(`${call} has a duration with an error or actions. Omit duration, so people have time to read and act.`)
    }
  }
  return issues
}
