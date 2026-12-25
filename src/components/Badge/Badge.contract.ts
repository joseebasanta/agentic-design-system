import { Children } from 'react'
import type { ReactNode } from 'react'

export const badgeColors = ['gray', 'blue', 'orange', 'red', 'green', 'yellow', 'purple', 'sky', 'pink', 'teal'] as const
export const badgeVisualStyles = ['filled', 'light', 'lighter', 'stroke'] as const
export const badgeSizes = ['medium', 'small'] as const
export const statusBadgeStatuses = ['success', 'warning', 'pending', 'error', 'information', 'disabled'] as const
export const statusBadgeVisualStyles = ['stroke', 'lighter'] as const

const present = (value: unknown) => value != null && value !== false && value !== ''

/** The children as text, or undefined when they contain an element. `{99}+` arrives as two pieces. */
function plainText(children: unknown) {
  const pieces = Children.toArray(children as ReactNode)
  return pieces.every((piece) => typeof piece === 'string' || typeof piece === 'number') ? pieces.join('').trim() : undefined
}

/** A short number such as 4, "12" or "99+" gets the round shape. */
export function isCount(children: unknown) {
  return /^\d{1,3}\+?$/.test(plainText(children) ?? '')
}

function unsupported(prop: string, value: unknown, options: readonly unknown[], result: string) {
  return value === undefined || options.includes(value)
    ? []
    : [`${prop}=${typeof value === 'string' ? `"${value}"` : `{${String(value)}}`} is not supported and renders as ${result}. Use ${options.join(', ')}.`]
}

const clickIssue = 'is a label, so onClick only works with a mouse. Put the badge inside a <button> or <a> instead.'

/** Usage problems TypeScript cannot catch, or that untyped code hits. Reported with devWarn; never thrown. */
export function getBadgeIssues(props: {
  children?: unknown
  color?: unknown
  visualStyle?: unknown
  size?: unknown
  dot?: unknown
  leadingIcon?: unknown
  trailingIcon?: unknown
  onClick?: unknown
}) {
  const issues: string[] = []
  if (plainText(props.children) === '') {
    issues.push('needs a label as children, such as "New" or a number.')
  }
  if ([props.dot, props.leadingIcon, props.trailingIcon].filter(present).length > 1) {
    issues.push('shows one of dot, leadingIcon and trailingIcon, in that order. Remove the others.')
  }
  if (props.onClick) issues.push(clickIssue)
  issues.push(
    ...unsupported('color', props.color, badgeColors, 'gray'),
    ...unsupported('visualStyle', props.visualStyle, badgeVisualStyles, 'lighter'),
    ...unsupported('size', props.size, badgeSizes, 'medium'),
  )
  return issues
}

/** Usage problems TypeScript cannot catch, or that untyped code hits. Reported with devWarn; never thrown. */
export function getStatusBadgeIssues(props: {
  children?: unknown
  status?: unknown
  visualStyle?: unknown
  icon?: unknown
  color?: unknown
  onClick?: unknown
}) {
  const issues: string[] = []
  if (plainText(props.children) === '') {
    issues.push('needs the status in words as children, such as "Paid". The icon and color are not enough.')
  }
  if (!(statusBadgeStatuses as readonly unknown[]).includes(props.status)) {
    issues.push(`status="${String(props.status)}" is not supported and renders as information. Use ${statusBadgeStatuses.join(', ')}. Figma's Completed is success and Failed is error.`)
  }
  if (props.icon !== undefined || props.color !== undefined) {
    issues.push('icon and color are ignored because the status sets them. Use Badge for your own icon or color.')
  }
  if (props.onClick) issues.push(clickIssue)
  issues.push(...unsupported('visualStyle', props.visualStyle, statusBadgeVisualStyles, 'stroke'))
  return issues
}
