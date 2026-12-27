import {
  createContext, memo, use, useEffect, useId, useImperativeHandle, useLayoutEffect, useMemo, useReducer, useRef, useState,
} from 'react'
import type { ComponentPropsWithRef, ReactNode, Ref } from 'react'
import { Icon } from '../../icons'
import { cx, devWarn } from '../../internal/devWarn'
import { CompactButton } from '../CompactButton'
import { drawerFooterDefaults, drawerHeaderDefaults } from './Drawer.defaults'
import {
  getDrawerBodyIssues, getDrawerFooterIssues, getDrawerHeaderIssues, getDrawerIssues, getDrawerNameIssues,
} from './Drawer.contract'
import './Drawer.css'

export interface DrawerProps extends Omit<ComponentPropsWithRef<'dialog'>, 'children' | 'open' | 'role' | 'onClose' | 'onCancel' | 'title'> {
  /** `DrawerHeader` first, then `DrawerBody`, and `DrawerFooter` if there is something to do. */
  children?: ReactNode
  /** Whether the drawer is open. */
  open: boolean
  /**
   * Runs with `false` on Escape, the close button and a click outside. It only asks: the drawer
   * stays until `open` is `false`, so you can first ask people about unsaved changes.
   */
  onOpenChange: (open: boolean) => void
  /** Name for screen readers. Only needed without a `DrawerHeader`, whose title is the name. */
  'aria-label'?: string
  /** The `<dialog>`. */
  ref?: Ref<HTMLDialogElement>
}

export interface DrawerHeaderProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'title'> {
  /** What the drawer is about, in a few words: "Edit profile". Screen readers say it when the drawer opens. */
  title: string
  /** One short sentence below the title. It makes the header taller. */
  description?: string
  /** Decorative icon before the title: `<Icon name="history-line" size={24} />`. With a description it gets a circle. */
  leadingIcon?: ReactNode
  /** A `Badge` after the title, such as the number of filters that are on. */
  badge?: ReactNode
  /** A `LinkButton` for the whole drawer, such as "Clear all". Put the main buttons in `DrawerFooter`. */
  actions?: ReactNode
  /** Content that stays below the title while the rest scrolls, such as a search field. */
  children?: ReactNode
  /**
   * Name of the close button for screen readers.
   * @default 'Close'
   */
  dismissLabel?: string
}

export interface DrawerBodyProps extends Omit<ComponentPropsWithRef<'div'>, 'role' | 'tabIndex'> {
  /** One or more `DrawerSection`s. This is the part that scrolls. */
  children?: ReactNode
}

export interface DrawerSectionProps extends Omit<ComponentPropsWithRef<'div'>, 'role' | 'title'> {
  /** Names the group on a gray band: "Contact". Leave it out when the drawer has only one group. */
  title?: string
  /** The content. The section adds 20 px of space around it. */
  children?: ReactNode
}

export interface DrawerFooterProps extends ComponentPropsWithRef<'div'> {
  /** One or two `Button`s. Put the main one last, and only one `visualStyle="filled"`. */
  children: ReactNode
  /** What belongs next to the buttons: a `Checkbox`, a `LinkButton`, or the step people are on. */
  leadingContent?: ReactNode
  /**
   * The buttons share the width. With `false`, or with `leadingContent`, they sit at the end.
   * @default true
   */
  fullWidth?: boolean
}

interface DrawerContextValue {
  titleId: string
  descriptionId: string
  dismiss: () => void
  setDescribed: (described: boolean) => void
}

const DrawerContext = createContext<DrawerContextValue | null>(null)

/** Keeps the last content while the drawer slides away, so it does not go empty when a product clears its data. */
const Content = memo(
  ({ children }: { open: boolean; children?: ReactNode }) => <div className="ads-drawer__panel">{children}</div>,
  (_, next) => !next.open,
)

/**
 * A panel at the side of the window for details or a task, while the page stays behind it.
 * It is a native modal dialog: Escape closes it, and focus goes back to where it was.
 * @example
 * ```tsx
 * import { Button, Drawer, DrawerBody, DrawerFooter, DrawerHeader, DrawerSection } from '@joseebasanta/agentic-design-system'
 *
 * <Drawer open={open} onOpenChange={setOpen}>
 *   <DrawerHeader title="Transaction details" />
 *   <DrawerBody>
 *     <DrawerSection title="Amount">$45.00</DrawerSection>
 *   </DrawerBody>
 *   <DrawerFooter>
 *     <Button appearance="neutral" visualStyle="stroke" onClick={share}>Share</Button>
 *   </DrawerFooter>
 * </Drawer>
 * ```
 */
export function Drawer(props: DrawerProps) {
  const { children, open = false, onOpenChange, 'aria-label': label, className, ref, onKeyDown, onMouseDown, onClick, ...rest } = props
  devWarn('Drawer', getDrawerIssues(props))
  const attributes: Record<string, unknown> = { ...rest }
  delete attributes.side

  const root = useRef<HTMLDialogElement>(null)
  const pressedOutside = useRef(false)
  useImperativeHandle(ref, () => root.current!, [])
  const id = useId()
  const titleId = `${id}-title`
  const descriptionId = `${id}-description`
  const [described, setDescribed] = useState(false)
  // The content stays while the drawer slides away.
  const [mounted, setMounted] = useState(false)
  const [closedByBrowser, checkAgain] = useReducer((count: number) => count + 1, 0)

  // The dialog opens empty and gets its content right after, before anything is painted. So focus
  // starts on the dialog, which screen readers introduce with its title, and `autoFocus` still works.
  useLayoutEffect(() => {
    const dialog = root.current
    if (!open || !dialog) return
    const before = document.activeElement
    dialog.showModal()
    setMounted(true)
    return () => {
      dialog.close()
      // Safari does not focus a button on click, so the dialog has nothing to give the focus back to.
      if (document.activeElement === document.body && before instanceof HTMLElement) before.focus()
    }
  }, [open, closedByBrowser])

  useEffect(() => {
    if (open || !mounted) return
    let current = true
    const animations = root.current?.getAnimations({ subtree: true }) ?? []
    void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => { if (current) setMounted(false) })
    return () => { current = false }
  }, [open, mounted])

  useEffect(() => {
    if (open && mounted) devWarn('Drawer', getDrawerNameIssues(Boolean(label?.trim() || document.getElementById(titleId))))
  }, [open, mounted, label, titleId])

  const dismissRef = useRef(onOpenChange)
  useLayoutEffect(() => { dismissRef.current = onOpenChange })
  const context = useMemo<DrawerContextValue>(
    () => ({ titleId, descriptionId, setDescribed, dismiss: () => dismissRef.current?.(false) }),
    [titleId, descriptionId],
  )

  return (
    <dialog {...attributes} ref={root} className={cx('ads-drawer', className)}
      aria-label={label} aria-labelledby={label ? undefined : titleId} aria-describedby={described ? descriptionId : undefined}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.key !== 'Escape' || event.defaultPrevented || event.nativeEvent.isComposing) return
        event.preventDefault()
        event.stopPropagation()
        onOpenChange?.(false)
      }}
      // The back gesture on Android, which sends no key.
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return
        event.preventDefault()
        onOpenChange?.(false)
      }}
      // Browsers may close a dialog by themselves. Tell the product, and open it again if `open` stays true.
      // The event arrives late: after a quick reopen the dialog is open again, and that is not a close.
      onClose={(event) => {
        if (!open || event.target !== event.currentTarget || event.currentTarget.open) return
        onOpenChange?.(false)
        checkAgain()
      }}
      // Only the overlay is the dialog itself. Selecting text and letting go outside does not count.
      onMouseDown={(event) => {
        onMouseDown?.(event)
        pressedOutside.current = event.target === event.currentTarget
      }}
      onClick={(event) => {
        onClick?.(event)
        if (pressedOutside.current && event.target === event.currentTarget) onOpenChange?.(false)
        pressedOutside.current = false
      }}>
      {mounted && <DrawerContext value={context}><Content open={open}>{children}</Content></DrawerContext>}
    </dialog>
  )
}

/**
 * The top of a Drawer: its title and the close button. It stays in place while the body scrolls.
 * @example
 * ```tsx
 * import { DrawerHeader } from '@joseebasanta/agentic-design-system'
 *
 * <DrawerHeader title="Service fee" description="Configure your pricing and terms" />
 * ```
 */
export function DrawerHeader(props: DrawerHeaderProps) {
  const {
    title, description, leadingIcon, badge, actions, children, dismissLabel = drawerHeaderDefaults.dismissLabel, className, ...rest
  } = props
  const drawer = use(DrawerContext)
  devWarn('DrawerHeader', getDrawerHeaderIssues(props as { title?: unknown }, drawer !== null))
  const attributes: Record<string, unknown> = { ...rest }
  delete attributes.onDismiss
  const described = Boolean(description)
  const setDescribed = drawer?.setDescribed
  useLayoutEffect(() => {
    setDescribed?.(described)
    return () => setDescribed?.(false)
  }, [setDescribed, described])

  return (
    <div {...attributes} className={cx('ads-drawer-header', described && 'ads-drawer-header--large', className)}>
      <div className="ads-drawer-header__row">
        {leadingIcon && <span aria-hidden="true" className="ads-drawer-header__icon">{leadingIcon}</span>}
        <div className="ads-drawer-header__text">
          <div className="ads-drawer-header__title">
            <h2 id={drawer?.titleId} className="ads-type-label-lg">{title}</h2>
            {badge}
          </div>
          {description && <p id={drawer?.descriptionId} className="ads-type-paragraph-sm ads-drawer-header__description">{description}</p>}
        </div>
        {actions && <div className="ads-drawer-header__actions">{actions}</div>}
        <CompactButton aria-label={dismissLabel} icon={<Icon name="close-line" />} visualStyle="ghost" size="large" onClick={() => drawer?.dismiss()} />
      </div>
      {children}
    </div>
  )
}

/**
 * The part of a Drawer that scrolls, between the header and the footer.
 * @example
 * ```tsx
 * import { DrawerBody, DrawerSection } from '@joseebasanta/agentic-design-system'
 *
 * <DrawerBody>
 *   <DrawerSection title="Contact">matthew@example.com</DrawerSection>
 * </DrawerBody>
 * ```
 */
export function DrawerBody({ children, className, ref, onScroll, ...attributes }: DrawerBodyProps) {
  const drawer = use(DrawerContext)
  devWarn('DrawerBody', getDrawerBodyIssues(drawer !== null))
  const root = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => root.current!, [])
  const [scrolls, setScrolls] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  // When the content does not fit, the keyboard needs a place to scroll it from.
  useLayoutEffect(() => {
    const body = root.current!
    const observer = new ResizeObserver(() => setScrolls(body.scrollHeight > body.clientHeight + 1))
    observer.observe(body)
    observer.observe(body.firstElementChild!)
    return () => observer.disconnect()
  }, [])

  return (
    <div {...attributes} ref={root} className={cx('ads-drawer-body', scrolled && 'ads-drawer-body--scrolled', className)}
      {...(scrolls && { role: 'region', tabIndex: 0, 'aria-labelledby': attributes['aria-labelledby'] ?? (attributes['aria-label'] ? undefined : drawer?.titleId) })}
      onScroll={(event) => {
        onScroll?.(event)
        if (event.target === event.currentTarget) setScrolled(event.currentTarget.scrollTop > 0)
      }}>
      <div className="ads-drawer-body__content">{children}</div>
    </div>
  )
}

/**
 * A group of content in a DrawerBody, with a title on a gray band when there is more than one.
 * @example
 * ```tsx
 * import { DrawerSection } from '@joseebasanta/agentic-design-system'
 *
 * <DrawerSection title="Regional preferences">…</DrawerSection>
 * ```
 */
export function DrawerSection({ title, children, className, ...attributes }: DrawerSectionProps) {
  const id = useId()
  if (!title) return <div {...attributes} className={cx('ads-drawer-section', className)}><div className="ads-drawer-section__content">{children}</div></div>
  return (
    <div {...attributes} role="group" aria-labelledby={id} className={cx('ads-drawer-section ads-drawer-section--titled', className)}>
      <h3 id={id} className="ads-type-subheading-xs ads-drawer-section__title">{title}</h3>
      <div className="ads-drawer-section__content">{children}</div>
    </div>
  )
}

/**
 * The buttons at the bottom of a Drawer. They stay in view while the body scrolls.
 * @example
 * ```tsx
 * import { Button, DrawerFooter } from '@joseebasanta/agentic-design-system'
 *
 * <DrawerFooter>
 *   <Button appearance="neutral" visualStyle="stroke" onClick={close}>Cancel</Button>
 *   <Button type="submit" form="profile">Save changes</Button>
 * </DrawerFooter>
 * ```
 */
export function DrawerFooter(props: DrawerFooterProps) {
  const { children, leadingContent, fullWidth = drawerFooterDefaults.fullWidth, className, ...attributes } = props
  devWarn('DrawerFooter', getDrawerFooterIssues(props, use(DrawerContext) !== null))
  return (
    <div {...attributes} className={cx('ads-drawer-footer', fullWidth && !leadingContent && 'ads-drawer-footer--full-width', className)}>
      {leadingContent && <div className="ads-drawer-footer__leading">{leadingContent}</div>}
      <div className="ads-drawer-footer__buttons">{children}</div>
    </div>
  )
}
