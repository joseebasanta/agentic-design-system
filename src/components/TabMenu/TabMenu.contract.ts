export const tabMenuOrientations = ['horizontal', 'vertical'] as const
export const tabMenuVisualStyles = ['stroke', 'ghost'] as const

const empty = (value: unknown) => typeof value !== 'string' || !value.trim()
const quote = (values: string[]) => values.map((value) => `"${value}"`).join(', ')

/** Usage problems TypeScript cannot catch, or that untyped code hits. Reported with devWarn; never thrown. */
export function getTabMenuIssues(props: {
  title?: unknown; orientation?: string; visualStyle?: string; actions?: unknown; 'aria-label'?: unknown; 'aria-labelledby'?: unknown
}) {
  const issues: string[] = []
  if (empty(props.title) && empty(props['aria-label']) && empty(props['aria-labelledby'])) {
    issues.push('needs a name that says what the tabs are for: aria-label="Settings", or a title above a vertical menu.')
  }
  if (props.orientation !== undefined && !(tabMenuOrientations as readonly string[]).includes(props.orientation)) {
    issues.push(`orientation="${props.orientation}" is not supported and renders as horizontal. Use ${tabMenuOrientations.join(' or ')}.`)
  }
  if (props.visualStyle !== undefined && !(tabMenuVisualStyles as readonly string[]).includes(props.visualStyle)) {
    issues.push(`visualStyle="${props.visualStyle}" is not supported and renders as stroke. Use ${tabMenuVisualStyles.join(' or ')}.`)
  }
  if (props.orientation === 'vertical' && props.actions) {
    issues.push('actions only show on a horizontal menu. Put the button next to a vertical one.')
  }
  return issues
}

/** Same as above, for the tabs that are on the page. Only inside Tabs. */
export function getTabMenuValueIssues(value: string | undefined, values: string[], hasPanel: boolean) {
  const issues: string[] = []
  const repeated = [...new Set(values.filter((item, index) => values.indexOf(item) !== index))]
  if (repeated.length) issues.push(`two tabs have the value ${quote(repeated)}. Each TabMenuItem needs its own.`)
  if (values.length && (value === undefined || !values.includes(value))) {
    issues.push(`no tab has the value ${value === undefined ? 'of Tabs, which has none' : `"${value}"`}, so the keyboard cannot reach the tabs. Use one of ${quote(values)}.`)
  } else if (values.length && !hasPanel) {
    issues.push(`there is no <TabPanel value="${value}">. Put the content of each tab in a TabPanel inside the same Tabs.`)
  }
  return issues
}

/** Same as above, for one tab. */
export function getTabMenuItemIssues(props: { children?: unknown; href?: unknown; value?: unknown; 'aria-current'?: unknown }, inMenu: boolean, inTabs: boolean) {
  const issues: string[] = []
  if (empty(props.children)) issues.push('needs its name as text, such as <TabMenuItem>Profile</TabMenuItem>.')
  if (!inMenu) {
    issues.push('must be inside TabMenu.')
  } else if (inTabs) {
    if (empty(props.value)) issues.push('needs a value inside Tabs, the same as on its TabPanel.')
    if (props.href !== undefined) issues.push('href does nothing inside Tabs, which show content on the same page. For links to pages, use TabMenu without Tabs.')
    if (props['aria-current'] !== undefined) issues.push('aria-current is for links. Inside Tabs, the value of Tabs says which tab is on.')
  } else if (empty(props.href) || (props.href as string).trim() === '#') {
    issues.push('needs an href with a real destination. To change content on the same page, put the TabMenu inside Tabs.')
  }
  return issues
}

/** Same as above, for Tabs. */
export function getTabsIssues(props: { value?: unknown; defaultValue?: unknown; onValueChange?: unknown }) {
  const issues: string[] = []
  if (props.value === undefined && props.defaultValue === undefined) {
    issues.push('needs a value with onValueChange, or a defaultValue, that says which tab is on.')
  }
  if (props.value !== undefined && props.onValueChange === undefined) {
    issues.push('value needs onValueChange, or the tabs do nothing. Use defaultValue when your code does not need to know.')
  }
  return issues
}

/** Same as above, for the content of a tab. */
export function getTabPanelIssues(props: { value?: unknown }, inTabs: boolean) {
  const issues: string[] = []
  if (!inTabs) issues.push('must be inside Tabs, and not inside another TabPanel of them.')
  if (empty(props.value)) issues.push('needs the value of its TabMenuItem.')
  return issues
}
