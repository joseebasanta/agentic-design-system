export const ratingSymbols = ['star', 'heart'] as const
export const ratingBarSymbols = ['emoji', 'number', 'star', 'heart'] as const
export const ratingOrientations = ['horizontal', 'vertical'] as const

const isText = (value: unknown) => typeof value === 'string' && value.trim() !== ''
const listed = (list: readonly string[], value: unknown) => list.includes(value as string)

/** Usage problems TypeScript cannot catch. Reported with devWarn; never thrown. */
export function getRatingIssues(props: { value?: unknown; symbol?: unknown; orientation?: unknown; onClick?: unknown; onChange?: unknown; onValueChange?: unknown }) {
  const issues: string[] = []
  if (typeof props.value !== 'number' || !(props.value >= 0 && props.value <= 5)) {
    issues.push('needs a value from 0 to 5. Without any ratings yet, show "No ratings yet" instead.')
  }
  if (props.symbol !== undefined && !listed(ratingSymbols, props.symbol)) {
    issues.push(`symbol="${String(props.symbol)}" is not supported and renders as star. Use star or heart.`)
  }
  if (props.orientation !== undefined && !listed(ratingOrientations, props.orientation)) {
    issues.push(`orientation="${String(props.orientation)}" is not supported and renders as horizontal. Use horizontal or vertical.`)
  }
  if (props.onClick !== undefined || props.onChange !== undefined || props.onValueChange !== undefined) {
    issues.push('only shows a rating. To ask for one, use RatingInput or RatingBar.')
  }
  return issues
}

interface FieldProps {
  label?: unknown
  'aria-label'?: unknown
  'aria-labelledby'?: unknown
  sublabel?: unknown
  error?: unknown
  required?: unknown
  value?: unknown
  defaultValue?: unknown
  onValueChange?: unknown
  onChange?: unknown
  optionLabels?: unknown
  symbol?: unknown
  comment?: unknown
}

const isOption = (value: unknown) => typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 5

function getFieldIssues(props: FieldProps) {
  const issues: string[] = []
  if (!isText(props.label) && !isText(props['aria-label']) && !isText(props['aria-labelledby'])) {
    issues.push('needs the question as label. If a title on the page already asks it, pass aria-labelledby or aria-label.')
  }
  for (const prop of ['value', 'defaultValue'] as const) {
    const value = props[prop]
    if (value !== undefined && value !== null && !isOption(value)) {
      issues.push(`${prop} must be 1, 2, 3, 4 or 5, or null when there is no answer yet. For an average such as 4.5, use Rating.`)
    }
  }
  if (props.value !== undefined && typeof props.onValueChange !== 'function') {
    issues.push('value without onValueChange cannot change. Pass onValueChange, or use defaultValue. To only show a rating, use Rating.')
  }
  if (props.value !== undefined && props.defaultValue !== undefined) {
    issues.push('has value and defaultValue. value is used; remove defaultValue.')
  }
  if (props.error !== undefined && !isText(props.error)) {
    issues.push('error must be a message that says what to do, such as "Choose a rating". Omit it when the answer is valid.')
  }
  if (props.required && typeof props.sublabel === 'string' && /optional/i.test(props.sublabel)) {
    issues.push('is required but its sublabel says "optional".')
  }
  if (props.optionLabels !== undefined && !(Array.isArray(props.optionLabels) && props.optionLabels.length === 5 && props.optionLabels.every(isText))) {
    issues.push('optionLabels needs five texts, from the worst to the best. The missing ones use the default.')
  }
  if (props.onChange !== undefined) issues.push('has no onChange. Use onValueChange, which gets the number.')
  return issues
}

/** Same as above, for the cells. */
export function getRatingInputIssues(props: FieldProps) {
  const issues = getFieldIssues(props)
  if (props.symbol !== undefined && !listed(ratingSymbols, props.symbol)) {
    issues.push(`symbol="${String(props.symbol)}" is not supported and renders as star. Use star or heart, or RatingBar for emoji and number.`)
  }
  if (props.comment !== undefined) issues.push('comment is ignored. Use RatingBar, or put a text field below.')
  return issues
}

/** Same as above, for the bar. */
export function getRatingBarIssues(props: FieldProps & { description?: unknown }) {
  const issues = getFieldIssues(props)
  if (props.symbol !== undefined && !listed(ratingBarSymbols, props.symbol)) {
    issues.push(`symbol="${String(props.symbol)}" is not supported and renders as emoji. Use emoji, number, star or heart.`)
  }
  if (props.symbol === 'number' && !props.description && !isText(props['aria-describedby' as keyof FieldProps])) {
    issues.push('with numbers needs a description that says which end is good, such as "1 is very bad and 5 is very good".')
  }
  if (props.comment !== undefined && !isText((props.comment as { label?: unknown } | null)?.label)) {
    issues.push('comment needs a label, such as comment={{ label: "Tell us why" }}. Screen readers read it.')
  }
  return issues
}
