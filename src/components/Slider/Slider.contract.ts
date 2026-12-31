export const sliderValueDisplays = ['text', 'tooltip', 'none'] as const

interface CommonProps {
  label?: unknown
  min?: unknown
  max?: unknown
  step?: unknown
  marks?: unknown
  valueDisplay?: unknown
  value?: unknown
  defaultValue?: unknown
  onValueChange?: unknown
  'aria-label'?: unknown
  'aria-labelledby'?: unknown
}

const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)

/** Counting in steps from `min`, with room for 0.1 + 0.2. */
const isOnStep = (value: number, min: number, step: number) => Math.abs((value - min) / step - Math.round((value - min) / step)) < 1e-6

function getScale({ min = 0, max = 100, step = 1 }: CommonProps) {
  return isNumber(min) && isNumber(max) && min < max && isNumber(step) && step > 0 ? { min, max, step } : undefined
}

function getCommonIssues(props: CommonProps) {
  const issues: string[] = []
  const { label, marks, valueDisplay, value, defaultValue, onValueChange } = props
  if (!label && !props['aria-label'] && !props['aria-labelledby']) {
    issues.push('needs a name: label ("Price"), or aria-labelledby with the id of a title that is already there.')
  }
  const scale = getScale(props)
  if (!scale) issues.push('min must be below max, and step above 0. People cannot use it like this.')
  else {
    if (!isOnStep(scale.max, scale.min, scale.step)) {
      issues.push(`people cannot reach max={${scale.max}} from min={${scale.min}} in steps of ${scale.step}. Change one of them.`)
    }
    if (Array.isArray(marks)) {
      const wrong = marks.filter((mark) => !isNumber(mark?.value) || mark.value < scale.min || mark.value > scale.max || !isOnStep(mark.value, scale.min, scale.step))
      if (wrong.length > 0) issues.push(`people cannot choose these marks: ${wrong.map((mark) => mark?.label ?? mark?.value).join(', ')}. Use values from min to max, on a step.`)
    }
  }
  if (valueDisplay !== undefined && !(sliderValueDisplays as readonly unknown[]).includes(valueDisplay)) {
    issues.push(`valueDisplay must be one of: ${sliderValueDisplays.join(', ')}. It uses text now.`)
  }
  if (value !== undefined && defaultValue !== undefined) issues.push('has value and defaultValue. Use value with onValueChange, or only defaultValue.')
  if (value !== undefined && !onValueChange) issues.push('has a value but no onValueChange, so people cannot change it. Add it, or use defaultValue.')
  if ('onChange' in props && (props as { onChange?: unknown }).onChange) issues.push('ignores onChange. Use onValueChange(value), or onValueCommit(value) when people let go.')
  return issues
}

/** Usage problems TypeScript cannot catch, or that untyped code hits. Reported with devWarn; never thrown. */
export function getSliderIssues(props: CommonProps) {
  const issues = getCommonIssues(props)
  const scale = getScale(props)
  const value = props.value ?? props.defaultValue
  if (scale && value !== undefined && (!isNumber(value) || value < scale.min || value > scale.max)) {
    issues.push(`the value must be a number from ${scale.min} to ${scale.max}. It shows the nearest one. For two numbers, use RangeSlider.`)
  }
  return issues
}

export function getRangeSliderIssues(props: CommonProps) {
  const issues = getCommonIssues(props)
  const scale = getScale(props)
  const value = (props.value ?? props.defaultValue) as { start?: unknown; end?: unknown } | undefined
  if (scale && value !== undefined) {
    const { start, end } = value ?? {}
    if (!isNumber(start) || !isNumber(end) || start < scale.min || end > scale.max || start > end) {
      issues.push(`the value must be { start, end }, from ${scale.min} to ${scale.max}, with the lower one first. It shows the nearest one.`)
    }
  }
  return issues
}
