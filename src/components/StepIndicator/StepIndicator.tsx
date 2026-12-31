import { Children, createContext, Fragment, isValidElement, use, useId } from 'react'
import type { ComponentPropsWithRef, HTMLAttributes, MouseEvent, ReactNode, Ref } from 'react'
import { Icon } from '../../icons'
import { cx, devWarn } from '../../internal/devWarn'
import { useLinkComponent } from '../../provider/AdsProvider'
import {
  getStepIndicatorIssues, getStepIndicatorItemIssues, getStepIndicatorSidebarIssues, getStepperDotsIssues,
  stepIndicatorOrientations, stepIndicatorSidebarHeadingLevels, stepperDotsSizes,
} from './StepIndicator.contract'
import { stepIndicatorDefaults, stepIndicatorSidebarDefaults, stepperDotsDefaults } from './StepIndicator.defaults'
import './StepIndicator.tokens.css'
import './StepIndicator.css'

/** In a row, or as a list of rows. */
export type StepIndicatorOrientation = 'horizontal' | 'vertical'
export type StepIndicatorSidebarHeadingLevel = 2 | 3 | 4 | 5 | 6
/** Dots of 8 px, or of 4 px. */
export type StepperDotsSize = 'small' | 'x-small'

export interface StepIndicatorProps extends Omit<ComponentPropsWithRef<'ol'>, 'children' | 'color' | 'role' | 'start' | 'reversed' | 'type'> {
  /**
   * The step people are on, starting at 1. The steps before it are completed. When everything is
   * done, pass one more than the number of steps.
   */
  step: number
  /** One `StepIndicatorItem` per step, in order. */
  children?: ReactNode
  /**
   * `horizontal` at the top of a page, `vertical` next to the form or on a small screen.
   * @default 'horizontal'
   */
  orientation?: StepIndicatorOrientation
  /**
   * What the steps are for, such as "Checkout". Screen readers say it. Translate it.
   * @default 'Progress'
   */
  'aria-label'?: string
  /**
   * What screen readers say after the name of a completed step. Translate it.
   * @default 'completed'
   */
  completedLabel?: string
}

export interface StepIndicatorItemProps extends Omit<HTMLAttributes<HTMLElement>, 'children' | 'color' | 'role' | 'aria-current'> {
  /** The name of the step, in one or two words: "Payment". */
  children: string
  /** Where the step is, when it has its own address. Only on steps that people can open. */
  href?: string
  /** Goes to the step, when it has no address of its own. Only on steps that people can open. */
  onClick?: (event: MouseEvent<HTMLElement>) => void
  /**
   * Only for exceptions. `true` keeps the check on a later step when people go back, and `false`
   * shows a step they skipped. By default, the steps before the current one are completed.
   */
  completed?: boolean
  /** The `<a>` with `href`, the `<button>` with `onClick`, or else a `<span>`. */
  ref?: Ref<HTMLElement>
}

export interface StepIndicatorSidebarProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'color' | 'title'> {
  /** What the steps are for: "Send money". It also names the steps for screen readers. */
  title: string
  /**
   * The step people are on, starting at 1. The steps before it are completed. When everything is
   * done, pass one more than the number of steps.
   */
  step: number
  /** One `StepIndicatorItem` per step, in order. */
  children?: ReactNode
  /** Help at the bottom, such as a sentence and a contact button. */
  footer?: ReactNode
  /**
   * Level of the title in the page, 2 to 6.
   * @default 2
   */
  headingLevel?: StepIndicatorSidebarHeadingLevel
  /**
   * What screen readers say after the name of a completed step. Translate it.
   * @default 'completed'
   */
  completedLabel?: string
}

export interface StepperDotsProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'color' | 'role'> {
  /** The step people are on, starting at 1. */
  step: number
  /** How many steps there are. One dot each. */
  stepCount: number
  /**
   * `small` has dots of 8 px, `x-small` of 4 px.
   * @default 'small'
   */
  size?: StepperDotsSize
  /**
   * What screen readers say. Translate it.
   * @default `Step ${step} of ${stepCount}`
   */
  'aria-label'?: string
}

interface StepContextValue {
  number: number
  /** The step people are on. */
  step: number
  vertical: boolean
  completedLabel: string
}

/** Set around each item. Undefined outside a StepIndicator. */
const StepContext = createContext<StepContextValue | undefined>(undefined)

/** Every step gets its own list item, also when some come together in a fragment. */
function toSteps(children: ReactNode): ReactNode[] {
  return Children.toArray(children).flatMap((child) =>
    isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment ? toSteps(child.props.children) : [child])
}

/**
 * The steps of a longer task, with a check on the ones that are done and a number on the rest.
 * Use it for three to five steps in a fixed order: sign up, checkout, send money.
 *
 * Use StepperDots when there is no room for names, and ProgressBar when there are no steps.
 * @example
 * ```tsx
 * import { StepIndicator, StepIndicatorItem } from '@joseebasanta/agentic-design-system'
 *
 * <StepIndicator step={2} aria-label="Sign up">
 *   <StepIndicatorItem href="/sign-up/personal">Personal</StepIndicatorItem>
 *   <StepIndicatorItem>Role</StepIndicatorItem>
 *   <StepIndicatorItem>Position</StepIndicatorItem>
 * </StepIndicator>
 * ```
 */
export function StepIndicator(props: StepIndicatorProps) {
  const {
    step,
    children,
    orientation = stepIndicatorDefaults.orientation,
    'aria-label': label,
    'aria-labelledby': labelledBy,
    completedLabel = stepIndicatorDefaults.completedLabel,
    className,
    ...attributes
  } = props
  const steps = toSteps(children)
  devWarn('StepIndicator', getStepIndicatorIssues(props, steps.length))
  if (steps.length === 0) return null

  // Untyped callers can pass anything: fall back to the default.
  const vertical = orientation === stepIndicatorOrientations[1]

  return (
    // Safari drops the list for screen readers when it has no markers, so the role says it again.
    <ol {...attributes} role="list" aria-labelledby={labelledBy}
      aria-label={label ?? (labelledBy ? undefined : stepIndicatorDefaults['aria-label'])}
      className={cx('ads-step-indicator', vertical && 'ads-step-indicator--vertical', className)}>
      {steps.map((item, index) => (
        // The position is the identity of a step: they keep their order.
        <li key={index} className="ads-step-indicator__step">
          <StepContext value={{ number: index + 1, step, vertical, completedLabel }}>{item}</StepContext>
          {!vertical && index < steps.length - 1 && (
            <span className="ads-step-indicator__arrow" aria-hidden="true"><Icon name="arrow-right-s-line" size={20} /></span>
          )}
        </li>
      ))}
    </ol>
  )
}

/**
 * One step of a StepIndicator or StepIndicatorSidebar. Its number and state come from its place.
 * With `href` it is a link, with `onClick` a button, and with neither only text.
 * @example
 * ```tsx
 * import { StepIndicator, StepIndicatorItem } from '@joseebasanta/agentic-design-system'
 *
 * <StepIndicator step={3} aria-label="Checkout">
 *   <StepIndicatorItem onClick={() => setStep(1)}>Address</StepIndicatorItem>
 *   <StepIndicatorItem onClick={() => setStep(2)}>Payment</StepIndicatorItem>
 *   <StepIndicatorItem>Summary</StepIndicatorItem>
 * </StepIndicator>
 * ```
 */
export function StepIndicatorItem(props: StepIndicatorItemProps) {
  const { children, href, onClick, completed: requestedCompleted, className, ref, ...attributes } = props
  const LinkComponent = useLinkComponent()
  const context = use(StepContext)
  devWarn('StepIndicatorItem', getStepIndicatorItemIssues(props, context !== undefined))

  const { number, step, vertical, completedLabel } = context ?? { number: 1, step: 0, vertical: false, completedLabel: '' }
  const current = number === step
  const completed = !current && (requestedCompleted ?? number < step)
  const shared = {
    ...attributes,
    'aria-current': current ? 'step' as const : undefined,
    className: cx(
      'ads-type-paragraph-sm', 'ads-step-indicator-item',
      vertical && 'ads-step-indicator-item--vertical',
      current && 'ads-step-indicator-item--current',
      completed && 'ads-step-indicator-item--completed',
      className,
    ),
  }
  const content = <>
    <span className="ads-type-label-xs ads-step-indicator-item__circle">
      {completed ? <>
        <span className="ads-step-indicator-item__check" aria-hidden="true" />
        <span className="ads-step-indicator__visually-hidden">{number}</span>
      </> : number}
    </span>
    <span className="ads-step-indicator-item__label">{children}</span>
    {completed && <span className="ads-step-indicator__visually-hidden">{completedLabel}</span>}
    {vertical && current && (
      <span className="ads-step-indicator-item__arrow" aria-hidden="true"><Icon name="arrow-right-s-line" size={20} /></span>
    )}
  </>

  if (href !== undefined) {
    return <LinkComponent {...shared} ref={ref as Ref<HTMLAnchorElement>} href={href} onClick={onClick}>{content}</LinkComponent>
  }
  if (onClick) return <button {...shared} ref={ref as Ref<HTMLButtonElement>} type="button" onClick={onClick}>{content}</button>
  return <span {...shared} ref={ref as Ref<HTMLSpanElement>}>{content}</span>
}

/**
 * A panel next to a longer task: a title, the steps from top to bottom, and help below.
 * It is 264 px wide and as tall as its row.
 *
 * On a phone, use StepIndicator or StepperDots above the form.
 * @example
 * ```tsx
 * import { Button, StepIndicatorItem, StepIndicatorSidebar } from '@joseebasanta/agentic-design-system'
 *
 * <StepIndicatorSidebar title="Send money" step={1}
 *   footer={<Button appearance="neutral" visualStyle="stroke" href="/help">Contact us</Button>}>
 *   <StepIndicatorItem>Recipient</StepIndicatorItem>
 *   <StepIndicatorItem>Amount</StepIndicatorItem>
 *   <StepIndicatorItem>Summary</StepIndicatorItem>
 * </StepIndicatorSidebar>
 * ```
 */
export function StepIndicatorSidebar(props: StepIndicatorSidebarProps) {
  const {
    title,
    step,
    children,
    footer,
    headingLevel = stepIndicatorSidebarDefaults.headingLevel,
    completedLabel = stepIndicatorSidebarDefaults.completedLabel,
    className,
    ...attributes
  } = props
  const titleId = useId()
  devWarn('StepIndicatorSidebar', getStepIndicatorSidebarIssues(props))
  const level = stepIndicatorSidebarHeadingLevels.find((option) => option === headingLevel) ?? stepIndicatorSidebarDefaults.headingLevel
  const Title = `h${level}` as const

  return (
    <div {...attributes} className={cx('ads-step-indicator-sidebar', className)}>
      <Title id={titleId} className="ads-type-subheading-xs ads-step-indicator-sidebar__title">{title}</Title>
      <StepIndicator orientation="vertical" step={step} aria-labelledby={titleId} completedLabel={completedLabel}>{children}</StepIndicator>
      {footer != null && footer !== false && <div className="ads-step-indicator-sidebar__footer">{footer}</div>}
    </div>
  )
}

/**
 * One dot per step, for a small space: a short tour, a card with news, the bottom of a dialog.
 * The dots only show where people are. They are too small to press, so add buttons.
 * @example
 * ```tsx
 * import { StepperDots } from '@joseebasanta/agentic-design-system'
 *
 * <StepperDots step={1} stepCount={3} />
 * ```
 */
export function StepperDots(props: StepperDotsProps) {
  const {
    step,
    stepCount,
    size: requestedSize = stepperDotsDefaults.size,
    'aria-label': label = `Step ${step} of ${stepCount}`,
    className,
    ...attributes
  } = props
  devWarn('StepperDots', getStepperDotsIssues(props))
  const size = stepperDotsSizes.find((option) => option === requestedSize) ?? stepperDotsDefaults.size
  const count = Number.isFinite(stepCount) ? Math.max(0, Math.floor(stepCount)) : 0
  if (count === 0) return null

  return (
    <div {...attributes} role="img" aria-label={label} className={cx('ads-stepper-dots', `ads-stepper-dots--${size}`, className)}>
      {Array.from({ length: count }, (_, index) => (
        <span key={index} className={cx('ads-stepper-dots__dot', index + 1 === step && 'ads-stepper-dots__dot--current')} />
      ))}
    </div>
  )
}
