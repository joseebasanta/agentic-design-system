const missing = (value: unknown) => value == null || value === false || value === ''
const blank = (value: unknown) => typeof value !== 'string' || !value.trim()

/** Usage problems TypeScript cannot catch, or that untyped code hits. Reported with devWarn; never thrown. */
export function getNotificationFeedIssues(props: { inline?: unknown; open?: unknown; onOpenChange?: unknown; anchor?: unknown; align?: unknown }) {
  const issues: string[] = []
  if (props.inline) {
    if (props.open !== undefined || props.anchor !== undefined) {
      issues.push('open and anchor are ignored because inline is set. An inline feed is always in the page.')
    }
  } else if (props.open === undefined) {
    issues.push('needs open and onOpenChange, such as <NotificationFeed open={open} onOpenChange={setOpen} anchor={button}>. To show it in the page, use inline.')
  } else if (typeof props.onOpenChange !== 'function') {
    issues.push('needs onOpenChange. Without it, Escape and a click outside cannot close the feed.')
  }
  if (props.align !== undefined && props.align !== 'start' && props.align !== 'end') {
    issues.push(`align="${String(props.align)}" is not supported and works like end. Use start or end.`)
  }
  return issues
}

/** Checked once the feed is on the page, because its name comes from the header. */
export function getNotificationFeedNameIssues({ named }: { named: boolean }) {
  return named ? [] : ['needs a name. Put a NotificationFeedHeader with a title first, or add an aria-label.']
}

const outside = (inside: boolean) => (inside ? [] : ['must be inside NotificationFeed.'])

export function getNotificationFeedHeaderIssues(props: { title?: unknown }, inside: boolean) {
  return [
    ...(blank(props.title) ? ['needs a title as text, such as title="Notifications". It is also the name of the feed.'] : []),
    ...outside(inside),
  ]
}

export function getNotificationFeedTabsIssues(props: { value?: unknown; onValueChange?: unknown }, inside: boolean) {
  const issues: string[] = []
  if (blank(props.value)) issues.push('needs value, the value of the tab that is on.')
  if (typeof props.onValueChange !== 'function') issues.push('needs onValueChange. Without it, the tabs do nothing.')
  return [...issues, ...outside(inside)]
}

/** Checked on the page: the tabs are children, so types cannot compare the values. */
export function getNotificationFeedTabValueIssues(value: string, values: readonly string[]) {
  const issues: string[] = []
  if (!values.includes(value)) {
    issues.push(`value="${value}" matches no tab, so none is on. The tabs have ${values.map((tab) => `"${tab}"`).join(', ') || 'no value'}.`)
  }
  if (new Set(values).size < values.length) issues.push('has two tabs with the same value. Each tab needs its own.')
  return issues
}

export function getNotificationFeedTabIssues(props: { children?: unknown; value?: unknown }, inside: boolean) {
  const issues: string[] = []
  if (blank(props.children)) issues.push('needs a text label, such as "Inbox". Put a count in badge.')
  if (blank(props.value)) issues.push('needs a value, such as value="inbox".')
  if (!inside) issues.push('must be inside NotificationFeedTabs.')
  return issues
}

export function getNotificationFeedItemIssues(props: { title?: unknown; time?: unknown; dateTime?: string; media?: unknown; description?: unknown; descriptionMedia?: unknown }, inside: boolean) {
  const issues: string[] = []
  if (missing(props.title)) {
    issues.push('needs a title that says what happened, such as <><strong>Wei Chen</strong> joined <strong>Final presentation</strong></>.')
  }
  if (blank(props.time)) issues.push('needs a time people can read, such as "8 min ago".')
  if (props.dateTime !== undefined && Number.isNaN(Date.parse(props.dateTime))) {
    issues.push(`dateTime="${props.dateTime}" is not a date computers can read. Use ISO 8601, such as "2026-03-21T03:12Z", and put the readable text in time.`)
  }
  if (missing(props.media)) {
    issues.push('needs media, so every row lines up: <Avatar size={40} name="Wei Chen" /> for a person, or <KeyIcon icon={…} /> for a system.')
  }
  if (!missing(props.descriptionMedia) && missing(props.description)) {
    issues.push('descriptionMedia is ignored because there is no description. A logo alone does not say which company it is.')
  }
  if (!inside) issues.push('must be inside NotificationFeedList.')
  return issues
}

export function getNotificationFeedFileIssues(props: { children?: unknown }) {
  return blank(props.children) ? ['needs the file name, such as "report.csv".'] : []
}

export function getNotificationFeedMessageIssues(props: { children?: unknown }) {
  return missing(props.children) ? ['needs the text people wrote.'] : []
}

export function getNotificationFeedFooterIssues(props: { children?: unknown; fullWidth?: unknown; navigateLabel?: unknown }, inside: boolean) {
  const issues: string[] = []
  if (props.fullWidth === true && missing(props.children)) issues.push('fullWidth needs a Button or LinkButton as children.')
  if (!blank(props.navigateLabel) && !String(props.navigateLabel).includes('{keys}')) {
    issues.push('navigateLabel needs {keys} where the arrows go, such as "Use {keys} to navigate".')
  }
  return [...issues, ...outside(inside)]
}
