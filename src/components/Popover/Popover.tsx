import { createContext, use, useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import type { ComponentPropsWithRef, ReactNode, Ref, RefObject } from 'react'
import { Icon } from '../../icons'
import { cx, devWarn } from '../../internal/devWarn'
import { placeOnSide } from '../../internal/placeOnSide'
import { CompactButton } from '../CompactButton'
import { KeyIcon } from '../KeyIcon'
import { popoverDefaults, popoverFooterDefaults } from './Popover.defaults'
import {
  getPopoverAnchorIssues, getPopoverContentIssues, getPopoverFooterIssues, getPopoverIssues, popoverAligns, popoverSides,
} from './Popover.contract'
import './Popover.css'

/** `start` and `end` are left and right, or the other way around in right-to-left languages. */
export type PopoverSide = 'top' | 'bottom' | 'start' | 'end'
export type PopoverAlign = 'start' | 'center' | 'end'

export interface PopoverProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'title' | 'role' | 'popover' | 'tabIndex'> {
  /** What does not fit in the description: a field, a picture, a short list. It goes below the text. */
  children?: ReactNode
  /** Whether the popover is open. */
  open: boolean
  /**
   * Runs with `false` on Escape, the close button, a click outside and when the focus moves on to
   * the page. It only asks: the popover stays until `open` is `false`.
   */
  onOpenChange: (open: boolean) => void
  /**
   * What it belongs to and points at, as a ref. For a button that opens it, add
   * `aria-haspopup="dialog"` and `aria-expanded={open}` to the button. Another ref moves the popover there.
   */
  anchor: RefObject<HTMLElement | null>
  /** What it is about, in a few words: "Share this board". Screen readers say it when the popover opens. */
  title?: string
  /** One to three short lines below the title. */
  description?: string
  /** Decorative icon above the title: `<Icon name="user-6-line" />`. It gets a circle of 48 px. */
  leadingIcon?: ReactNode
  /** A `PopoverFooter` with one or two buttons. */
  footer?: ReactNode
  /**
   * Side of the anchor. It moves to another side by itself when it does not fit.
   * @default 'bottom'
   */
  side?: PopoverSide
  /**
   * Which edge lines up with the anchor. Use `end` for a button at the end of a row or page. With
   * `side="start"` or `"end"`, `start` is the top.
   * @default 'start'
   */
  align?: PopoverAlign
  /**
   * The small triangle that points at the anchor. Leave it out when the popover is about more than that one thing.
   * @default true
   */
  tail?: boolean
  /**
   * The close button. Only leave it out when another button closes the popover.
   * @default true
   */
  dismissButton?: boolean
  /**
   * Name of the close button for screen readers.
   * @default 'Close'
   */
  dismissLabel?: string
  /**
   * Whether a click outside, or moving on with Tab, asks to close. Use `false` for a step of a tour,
   * which a stray click must not end.
   * @default true
   */
  dismissOnOutsideClick?: boolean
  /** Name for screen readers. Only needed without a `title`. */
  'aria-label'?: string
  /** The panel. */
  ref?: Ref<HTMLDivElement>
}

export interface PopoverFooterProps extends ComponentPropsWithRef<'div'> {
  /** One or two `Button`s with `size="small"`. Put the main one last, and only one `visualStyle="filled"`. */
  children: ReactNode
  /** A few words next to the buttons, such as "Step 1 of 4", or a `LinkButton`. */
  leadingContent?: ReactNode
  /**
   * The buttons share the width. With `false`, or with `leadingContent`, they sit at the end.
   * @default true
   */
  fullWidth?: boolean
}

const InsidePopover = createContext(false)

/**
 * A small panel that points at the thing it is about: an explanation, one quick change, or a step of
 * a tour. The page stays usable. Use a Dropdown for a list of actions, and a Modal when people must answer.
 * @example
 * ```tsx
 * import { Button, Popover, PopoverFooter } from '@joseebasanta/agentic-design-system'
 *
 * const button = useRef<HTMLButtonElement>(null)
 * const [open, setOpen] = useState(false)
 *
 * <Button ref={button} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(!open)}>Share</Button>
 * <Popover anchor={button} open={open} onOpenChange={setOpen}
 *   title="Share this board" description="People with the link can read it, but not change it."
 *   footer={<PopoverFooter><Button size="small" onClick={copy}>Copy link</Button></PopoverFooter>} />
 * ```
 */
export function Popover(props: PopoverProps) {
  const {
    children, open = false, onOpenChange, anchor, title, description, leadingIcon, footer,
    side = popoverDefaults.side, align = popoverDefaults.align, tail = popoverDefaults.tail,
    dismissButton = popoverDefaults.dismissButton, dismissLabel = popoverDefaults.dismissLabel,
    dismissOnOutsideClick = popoverDefaults.dismissOnOutsideClick,
    'aria-label': label, className, ref, onKeyDown, onBlur, ...rest
  } = props
  devWarn('Popover', getPopoverIssues(props))
  const attributes: Record<string, unknown> = { ...rest }
  delete attributes.size
  delete attributes.onDismiss
  const knownSide = popoverSides.includes(side) ? side : popoverDefaults.side
  const knownAlign = popoverAligns.includes(align) ? align : popoverDefaults.align

  const root = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => root.current!, [])
  const id = useId()
  const change = useRef(onOpenChange)
  useLayoutEffect(() => { change.current = onOpenChange })

  // The panel opens empty and gets its content right after, before anything is painted. So `autoFocus`
  // works in the content. Each opening has its own number, so it also works when the anchor changes.
  const times = useRef(0)
  const [shown, setShown] = useState(0)

  useLayoutEffect(() => {
    const panel = root.current
    if (!open || !panel) return
    const before = document.activeElement
    const button = () => anchor?.current
    // The browser puts the panel after its button in the Tab order, where it knows how.
    panel.showPopover(anchor?.current ? { source: anchor.current } : undefined)
    panel.focus({ preventScroll: true })
    if (before && before === anchor?.current) devWarn('Popover', getPopoverAnchorIssues(before))
    setShown(times.current += 1)
    return () => {
      // In here, or already gone with a button that was disabled. Elsewhere on the page it stays.
      const lost = () => document.activeElement === document.body || panel.contains(document.activeElement)
      const giveBack = lost()
      panel.hidePopover()
      setShown(0)
      // Not scrolling keeps a click outside where it is.
      if (giveBack) for (const element of [button(), before]) if (lost() && element instanceof HTMLElement) element.focus({ preventScroll: true })
    }
  }, [open, anchor])

  useLayoutEffect(() => {
    const panel = root.current
    const target = anchor?.current
    const scroller = content.current
    if (!shown || !panel || !target || !scroller) return
    const place = (event?: Event) => {
      // Scrolling the popover itself moves nothing.
      if (event?.target instanceof Node && panel.contains(event.target)) return
      placeOnSide(panel, scroller, target, { side: knownSide, align: knownAlign, tail })
    }
    target.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' })
    place()
    // A frame later: placing it can change its size again, which browsers report as an error.
    let frame = 0
    const resized = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => place())
    })
    for (const element of [panel, target, ...scroller.children]) resized.observe(element)
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      cancelAnimationFrame(frame)
      resized.disconnect()
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [shown, anchor, knownSide, knownAlign, tail])

  useEffect(() => {
    if (!shown) return
    const outside = (element: EventTarget | null) =>
      element instanceof Node && !root.current?.contains(element) && !anchor?.current?.contains(element)
    const press = (event: PointerEvent) => {
      // The button closes the popover with its own click.
      if (dismissOnOutsideClick && outside(event.target)) change.current?.(false)
    }
    // The focus can be on the page, because the page stays usable.
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented && !event.isComposing) change.current?.(false)
    }
    document.addEventListener('pointerdown', press, true)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', press, true)
      document.removeEventListener('keydown', escape)
    }
  }, [shown, anchor, dismissOnOutsideClick])

  useEffect(() => {
    if (!shown) return
    devWarn('Popover', getPopoverContentIssues({ hasAction: Boolean(content.current?.querySelector('button, a[href]')), dismissOnOutsideClick }))
  }, [shown, dismissOnOutsideClick])

  return (
    <div {...attributes} ref={root} popover="manual" role="dialog" tabIndex={-1} className={cx('ads-popover', className)}
      aria-label={label} aria-labelledby={title && !label ? `${id}-title` : undefined}
      aria-describedby={cx(attributes['aria-describedby'] as string | undefined, description && `${id}-description`) || undefined}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.key !== 'Escape' || event.defaultPrevented || event.nativeEvent.isComposing) return
        // Only this one, not the Drawer or the Modal it is in.
        event.preventDefault()
        event.stopPropagation()
        onOpenChange?.(false)
      }}
      onBlur={(event) => {
        onBlur?.(event)
        const next = event.relatedTarget
        if (dismissOnOutsideClick && next && !event.currentTarget.contains(next) && !anchor?.current?.contains(next)) onOpenChange?.(false)
      }}>
      {open && shown > 0 && (
        <InsidePopover value={true}>
          <div key={shown} ref={content} className="ads-popover__panel">
            <div className="ads-popover__content">
              {leadingIcon && <KeyIcon icon={leadingIcon} size={48} />}
              {(title || description) && (
                <div className="ads-popover__text">
                  {title && <h2 id={`${id}-title`} className="ads-type-label-md">{title}</h2>}
                  {description && <p id={`${id}-description`} className="ads-type-paragraph-sm">{description}</p>}
                </div>
              )}
              {children != null && children !== false && <div className="ads-type-paragraph-sm ads-popover__more">{children}</div>}
              {dismissButton && (
                <CompactButton aria-label={dismissLabel} icon={<Icon name="close-line" />} visualStyle="ghost" size="large"
                  className="ads-popover__close" onClick={() => onOpenChange?.(false)} />
              )}
            </div>
            {footer}
          </div>
          {tail && (
            <svg className="ads-popover__tail" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
              <path className="ads-popover__tail-line" d={tailShape} />
              <path className="ads-popover__tail-fill" d={tailShape} />
            </svg>
          )}
        </InsidePopover>
      )}
    </div>
  )
}

/**
 * From Figma: 16 by 8 px with a round tip. The last pixel covers the line of the panel.
 * It is in a square, so it turns without landing between two pixels.
 */
const tailShape = 'M4 9L10.586 2.414a2 2 0 0 1 2.828 0L20 9z'

/**
 * One or two buttons at the bottom of a Popover, with room for "Step 1 of 4" next to them.
 * @example
 * ```tsx
 * import { Button, PopoverFooter } from '@joseebasanta/agentic-design-system'
 *
 * <PopoverFooter leadingContent="Step 1 of 4">
 *   <Button size="small" appearance="neutral" visualStyle="stroke" onClick={back}>Back</Button>
 *   <Button size="small" onClick={next}>Next</Button>
 * </PopoverFooter>
 * ```
 */
export function PopoverFooter(props: PopoverFooterProps) {
  const { children, leadingContent, fullWidth = popoverFooterDefaults.fullWidth, className, ...attributes } = props
  devWarn('PopoverFooter', getPopoverFooterIssues(props, use(InsidePopover)))
  return (
    <div {...attributes} className={cx('ads-popover-footer', fullWidth && !leadingContent && 'ads-popover-footer--full-width', className)}>
      {leadingContent && <div className="ads-type-paragraph-sm ads-popover-footer__leading">{leadingContent}</div>}
      <div className="ads-popover-footer__buttons">{children}</div>
    </div>
  )
}
