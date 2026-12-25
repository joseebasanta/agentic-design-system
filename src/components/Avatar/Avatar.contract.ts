export const avatarSizes = [80, 72, 64, 56, 48, 40, 32, 24, 20] as const
export const compactAvatarGroupSizes = [40, 32, 24] as const
export const avatarColors = ['gray', 'yellow', 'blue', 'sky', 'purple', 'red'] as const
export const avatarFallbacks = ['initials', 'icon'] as const
export const avatarTopStatuses = ['verified', 'pin', 'favorite', 'add', 'remove', 'notification'] as const
export const avatarBottomStatuses = ['online', 'offline', 'busy', 'away'] as const
export const compactAvatarGroupVisualStyles = ['raised', 'stroke'] as const

const noText = (value: unknown) => typeof value !== 'string' || !value.trim()

function unsupported(prop: string, value: unknown, options: readonly unknown[], result: string) {
  return value === undefined || options.includes(value)
    ? []
    : [`${prop}=${typeof value === 'string' ? `"${value}"` : `{${String(value)}}`} is not supported and ${result}. Use ${options.join(', ')}.`]
}

/** Usage problems TypeScript cannot catch, or that untyped code hits. Reported with devWarn; never thrown. */
export function getAvatarIssues(props: {
  name?: unknown
  size?: unknown
  color?: unknown
  fallback?: unknown
  topStatus?: unknown
  bottomStatus?: unknown
  company?: { name?: unknown }
  children?: unknown
  onClick?: unknown
}, inGroup = false) {
  const issues: string[] = []
  if (noText(props.name)) {
    issues.push('needs a name, such as "Sophia Williams". It gives the initials and what screen readers say. For nobody yet, use name="Unassigned" fallback="icon".')
  }
  if (props.children != null) {
    issues.push('children are ignored. Pass name for the initials, or src for a picture.')
  }
  if (props.onClick) {
    issues.push('is a picture, so onClick only works with a mouse. Put the avatar inside a <button> or <a> instead.')
  }
  issues.push(
    ...unsupported('color', props.color, avatarColors, 'renders as gray'),
    ...unsupported('fallback', props.fallback, avatarFallbacks, 'renders as initials'),
  )
  if (inGroup) {
    if (props.size !== undefined) issues.push('size is ignored in a group. Set size on the group.')
    if (props.topStatus !== undefined || props.bottomStatus !== undefined || props.company !== undefined) {
      issues.push('has no status in a group, because the next avatar covers it. Show single avatars when the status matters.')
    }
    return issues
  }
  issues.push(
    ...unsupported('size', props.size, avatarSizes, 'renders as 40'),
    ...unsupported('topStatus', props.topStatus, avatarTopStatuses, 'is not shown'),
    ...unsupported('bottomStatus', props.bottomStatus, avatarBottomStatuses, 'is not shown'),
  )
  if (props.company !== undefined) {
    if (props.bottomStatus !== undefined) issues.push('company is ignored because bottomStatus uses the same corner. Use one of them.')
    if (noText(props.company?.name)) issues.push('company needs a name, so screen readers can say it.')
  }
  return issues
}

function groupIssues(props: { max?: unknown; total?: unknown; 'aria-label'?: unknown; 'aria-labelledby'?: unknown; 'aria-hidden'?: unknown }, count: number) {
  const issues: string[] = []
  if (count === 0) issues.push('has no avatars. Show a sentence such as "No members yet." instead of an empty group.')
  const hidden = props['aria-hidden'] === true || props['aria-hidden'] === 'true'
  if (!hidden && noText(props['aria-label']) && noText(props['aria-labelledby'])) {
    issues.push('needs an aria-label or aria-labelledby that says who these people are, such as "Reviewers".')
  }
  if (props.max !== undefined && !(Number.isInteger(props.max) && (props.max as number) > 0)) {
    issues.push(`max={${String(props.max)}} is not a whole number above 0, so the default is used.`)
  }
  if (props.total !== undefined && !((props.total as number) >= count)) {
    issues.push(`total={${String(props.total)}} is less than the ${count} avatars inside, so it is ignored. It is the number of all people, not only the hidden ones.`)
  }
  return issues
}

type GroupProps = Parameters<typeof groupIssues>[0] & { size?: unknown }

export function getAvatarGroupIssues(props: GroupProps, count: number) {
  return [...groupIssues(props, count), ...unsupported('size', props.size, avatarSizes, 'renders as 40')]
}

export function getCompactAvatarGroupIssues(props: GroupProps & { visualStyle?: unknown }, count: number) {
  return [
    ...groupIssues(props, count),
    ...unsupported('size', props.size, compactAvatarGroupSizes, 'renders as 24'),
    ...unsupported('visualStyle', props.visualStyle, compactAvatarGroupVisualStyles, 'renders as raised'),
  ]
}
