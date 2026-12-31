export const stepIndicatorOrientations = ['horizontal', 'vertical'] as const
export const stepperDotsSizes = ['small', 'x-small'] as const
export const stepIndicatorSidebarHeadingLevels = [2, 3, 4, 5, 6] as const

const empty = (value: unknown) => typeof value !== 'string' || !value.trim()

function getStepIssue(step: unknown, count: number) {
  if (count === 0) return []
  if (Number.isInteger(step) && (step as number) >= 1 && (step as number) <= count + 1) return []
  return [`step={${String(step)}} must be a whole number from 1 to ${count}, or ${count + 1} when every step is done.`]
}

/** Usage problems TypeScript cannot catch, or that untyped code hits. Reported with devWarn; never thrown. */
export function getStepIndicatorIssues(props: { step?: unknown; orientation?: string }, items: number) {
  const issues = getStepIssue(props.step, items)
  if (items < 2) {
    issues.push('needs two or more StepIndicatorItem children. Leave it out when there is only one step.')
  }
  if (props.orientation !== undefined && !(stepIndicatorOrientations as readonly string[]).includes(props.orientation)) {
    issues.push(`orientation="${props.orientation}" is not supported and renders as horizontal. Use ${stepIndicatorOrientations.join(' or ')}.`)
  }
  return issues
}

/** Same as above, for one step. */
export function getStepIndicatorItemIssues(props: { children?: unknown; href?: unknown }, inside: boolean) {
  const issues: string[] = []
  if (empty(props.children)) {
    issues.push('needs the name of the step as text, such as <StepIndicatorItem>Payment</StepIndicatorItem>.')
  }
  if (props.href !== undefined && (empty(props.href) || (props.href as string).trim() === '#')) {
    issues.push('href must be a real destination. Leave it out for a step people cannot open.')
  }
  if (!inside) {
    issues.push('must be inside StepIndicator or StepIndicatorSidebar, which give it its number and its state.')
  }
  return issues
}

/** Same as above, for the panel. The steps in it are checked by getStepIndicatorIssues. */
export function getStepIndicatorSidebarIssues(props: { title?: unknown }) {
  return empty(props.title) ? ['needs a title that says what the steps are for, such as title="Send money".'] : []
}

/** Same as above, for the dots. */
export function getStepperDotsIssues(props: { step?: unknown; stepCount?: unknown; size?: string }) {
  const count = Number.isInteger(props.stepCount) ? props.stepCount as number : 0
  const issues: string[] = []
  if (count < 2) {
    issues.push('stepCount must be a whole number, 2 or more. Leave the dots out when there is only one step.')
  } else if (!Number.isInteger(props.step) || (props.step as number) < 1 || (props.step as number) > count) {
    issues.push(`step={${String(props.step)}} must be a whole number from 1 to ${count}.`)
  }
  if (props.size !== undefined && !(stepperDotsSizes as readonly string[]).includes(props.size)) {
    issues.push(`size="${props.size}" is not supported and renders as small. Use ${stepperDotsSizes.join(' or ')}.`)
  }
  return issues
}
