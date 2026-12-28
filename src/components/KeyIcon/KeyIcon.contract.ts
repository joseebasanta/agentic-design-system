export const keyIconColors = ['gray', 'blue', 'orange', 'red', 'green', 'yellow', 'purple', 'pink', 'sky'] as const
export const keyIconSizes = [64, 56, 48, 40, 32] as const
export const keyIconVisualStyles = ['stroke', 'lighter'] as const
export const paymentCategories = ['water', 'gas', 'electricity', 'donation', 'internet', 'phone', 'rent', 'tax'] as const

/** Untyped callers can pass anything: fall back instead of rendering without a style. */
export function supported<T, F>(value: unknown, options: readonly T[], fallback: F): T | F {
  return options.find((option) => option === value) ?? fallback
}

const show = (value: unknown) => (typeof value === 'string' ? `"${value}"` : `{${String(value)}}`)

function unsupported(prop: string, value: unknown, options: readonly unknown[], result: string) {
  return value === undefined || options.includes(value)
    ? []
    : [`${prop}=${show(value)} is not supported and renders as ${result}. Use ${options.join(', ')}.`]
}

const clickIssue = 'is a picture, so onClick only works with a mouse. Use IconButton for an action.'

/** Usage problems TypeScript cannot catch. Reported with devWarn; never thrown. */
export function getKeyIconIssues(props: { icon?: unknown; size?: unknown; color?: unknown; visualStyle?: unknown; onClick?: unknown }) {
  const issues: string[] = []
  if (props.icon == null || props.icon === false || typeof props.icon === 'string') {
    issues.push('needs an icon, such as icon={<Icon name="lock-line" />}.')
  }
  if (props.onClick) issues.push(clickIssue)
  issues.push(
    ...unsupported('size', props.size, keyIconSizes, '40'),
    ...unsupported('color', props.color, keyIconColors, 'gray'),
    ...unsupported('visualStyle', props.visualStyle, keyIconVisualStyles, 'stroke'),
  )
  return issues
}

/** Usage problems TypeScript cannot catch. Reported with devWarn; never thrown. */
export function getPaymentIconIssues(props: { category?: unknown; icon?: unknown; color?: unknown; size?: unknown }) {
  const issues: string[] = []
  if (!(paymentCategories as readonly unknown[]).includes(props.category)) {
    issues.push(`category=${show(props.category)} is not supported and renders as a gray document. Use ${paymentCategories.join(', ')}, or KeyIcon with your own icon.`)
  }
  if (props.icon !== undefined || props.color !== undefined || props.size !== undefined) {
    issues.push('icon, color and size are ignored because the category sets them. Use KeyIcon for your own.')
  }
  return issues
}
