import { Children, createContext, isValidElement, use, useId, useMemo, useState } from 'react'
import type { ComponentPropsWithRef, ReactNode } from 'react'
import { cx, devWarn } from '../../internal/devWarn'
import { Icon } from '../../icons'
import { Dissolve } from '../../motion'
import { accordionDefaults, accordionItemDefaults } from './Accordion.defaults'
import { accordionHeadingLevels, accordionTogglePositions, getAccordionIssues, getAccordionItemIssues } from './Accordion.contract'
import './Accordion.css'

/** Heading element around each title, h2 to h6. */
export type AccordionHeadingLevel = 2 | 3 | 4 | 5 | 6
/** Side of the plus or minus: end is the right in left-to-right languages. */
export type AccordionTogglePosition = 'end' | 'start'

export interface AccordionProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** Two or more `AccordionItem` sections. */
  children: ReactNode
  /**
   * Heading level of every title, 2 to 6. Use one level below the heading above the
   * accordion, so screen reader users can jump between sections. It does not change the look.
   * @default 3
   */
  headingLevel?: AccordionHeadingLevel
  /**
   * Side of the plus or minus. `end` is the usual choice. `start` lines the titles up after
   * it, for wide content such as details or tables; items then have no `leadingIcon`.
   * @default 'end'
   */
  togglePosition?: AccordionTogglePosition
  /**
   * Opening one section closes the others. Use it only when people need one section and
   * never compare them, such as steps for different devices.
   * @default false
   */
  singleOpen?: boolean
}

export interface AccordionItemProps extends Omit<ComponentPropsWithRef<'div'>, 'title' | 'children'> {
  /** Text that is always visible. Say what is inside: a question, or a short name. */
  title: string
  /** Content shown while the section is open. Text, links, lists and form fields all work. */
  children: ReactNode
  /**
   * Decorative icon before the title: `<Icon name="lock-line" />`. Use one on every item or on
   * none. The item sets its size. Not shown with `togglePosition="start"`.
   */
  leadingIcon?: ReactNode
  /**
   * Starts open. The section then keeps its own state.
   * @default false
   */
  defaultOpen?: boolean
  /**
   * Open state when your code decides, such as opening the section with an error. Needs
   * `onOpenChange`. Otherwise use `defaultOpen`.
   */
  open?: boolean
  /** Runs with the new state when someone presses this title. */
  onOpenChange?: (open: boolean) => void
}

interface AccordionGroup {
  headingLevel: AccordionHeadingLevel
  togglePosition: AccordionTogglePosition
  singleOpen: boolean
  /** Section opened last. With singleOpen, only this one can stay open. */
  lastOpened?: string
  setLastOpened?: (id: string) => void
}

const AccordionContext = createContext<AccordionGroup>(accordionDefaults)

/**
 * A list of titled sections that open and close: FAQs, product details, long settings pages.
 * Each section works on its own unless `singleOpen` is set.
 *
 * Do not hide what most people need: show it as normal content. Use CompactButton with
 * `aria-expanded` for one small toggle beside a heading.
 * @example
 * ```tsx
 * import { Accordion, AccordionItem, Icon } from '@joseebasanta/agentic-design-system'
 *
 * <Accordion>
 *   <AccordionItem title="How can I track my order?" leadingIcon={<Icon name="map-pin-time-line" />} defaultOpen>
 *     We email you a tracking link when your order ships.
 *   </AccordionItem>
 *   <AccordionItem title="How do I reset my password?" leadingIcon={<Icon name="lock-line" />}>
 *     Select "Forgot password?" on the sign-in page.
 *   </AccordionItem>
 * </Accordion>
 * ```
 */
export function Accordion(props: AccordionProps) {
  const {
    headingLevel = accordionDefaults.headingLevel,
    togglePosition = accordionDefaults.togglePosition,
    singleOpen = accordionDefaults.singleOpen,
    children,
    className,
    ...attributes
  } = props
  const startsOpen = Children.toArray(children)
    .filter((child) => isValidElement<AccordionItemProps>(child) && child.props.defaultOpen).length
  devWarn('Accordion', getAccordionIssues(props, startsOpen))

  const [lastOpened, setLastOpened] = useState<string>()
  // Untyped callers can pass anything: fall back to the default.
  const level = accordionHeadingLevels.find((option) => option === headingLevel) ?? accordionDefaults.headingLevel
  const position = accordionTogglePositions.find((option) => option === togglePosition) ?? accordionDefaults.togglePosition
  const group = useMemo(() => ({
    headingLevel: level, togglePosition: position, singleOpen, lastOpened, setLastOpened,
  }), [level, position, singleOpen, lastOpened])

  return (
    <div {...attributes} className={cx('ads-accordion', className)}>
      <AccordionContext value={group}>{children}</AccordionContext>
    </div>
  )
}

/**
 * One section of an Accordion: a title that is always visible, and content that opens below it.
 * The whole title row is the button. Closed content stays in the page, so form values are kept.
 * @example
 * ```tsx
 * import { Accordion, AccordionItem } from '@joseebasanta/agentic-design-system'
 *
 * <Accordion>
 *   <AccordionItem title="Billing address" open={open} onOpenChange={setOpen}>…</AccordionItem>
 * </Accordion>
 * ```
 */
export function AccordionItem(props: AccordionItemProps) {
  const {
    title, children, leadingIcon,
    defaultOpen = accordionItemDefaults.defaultOpen,
    open: controlledOpen,
    onOpenChange,
    className,
    ...attributes
  } = props
  const { headingLevel, togglePosition, singleOpen, lastOpened, setLastOpened } = use(AccordionContext)
  devWarn('AccordionItem', getAccordionItemIssues(props, { togglePosition, singleOpen }))

  const id = useId()
  const [ownOpen, setOwnOpen] = useState(defaultOpen)
  const replaced = singleOpen && lastOpened !== undefined && lastOpened !== id
  const open = controlledOpen ?? (ownOpen && !replaced)

  function toggle() {
    setOwnOpen(!open)
    if (!open) setLastOpened?.(id)
    onOpenChange?.(!open)
  }

  const Heading = `h${headingLevel}` as const
  const icon = togglePosition === 'end' ? leadingIcon : undefined
  const plusMinus = (
    <span className="ads-accordion-item__icon ads-accordion-item__toggle" aria-hidden="true">
      <Dissolve active={open} speed="fast" from={<Icon name="add-line" size={20} />} to={<Icon name="subtract-line" size={20} />} />
    </span>
  )

  return (
    <div {...attributes} className={cx(
      'ads-accordion-item',
      `ads-accordion-item--toggle-${togglePosition}`,
      Boolean(icon) && 'ads-accordion-item--with-icon',
      open && 'ads-accordion-item--open',
      className,
    )}>
      <Heading className="ads-accordion-item__heading">
        <button type="button" className="ads-type-label-sm ads-accordion-item__trigger"
          id={`${id}-title`} aria-expanded={open} aria-controls={`${id}-content`} onClick={toggle}>
          {togglePosition === 'start' && plusMinus}
          {Boolean(icon) && <span className="ads-accordion-item__icon ads-accordion-item__leading" aria-hidden="true">{icon}</span>}
          <span className="ads-accordion-item__title">{title}</span>
          {togglePosition === 'end' && plusMinus}
        </button>
      </Heading>
      <div className="ads-accordion-item__panel" id={`${id}-content`}>
        <div className="ads-accordion-item__clip">
          <div className="ads-type-paragraph-sm ads-accordion-item__content">{children}</div>
        </div>
      </div>
    </div>
  )
}
