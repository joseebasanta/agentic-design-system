import {
  createContext, memo, use, useEffect, useId, useImperativeHandle, useLayoutEffect, useMemo, useReducer, useRef, useState,
} from 'react'
import type { ComponentPropsWithRef, ReactNode, Ref } from 'react'
import { devWarn } from './devWarn'

interface ModalDialogContextValue {
  titleId: string
  descriptionId: string
  dismiss: () => void
  setDescribed: (described: boolean) => void
}

const ModalDialogContext = createContext<ModalDialogContextValue | null>(null)

/** What the parts of a dialog share, or `null` outside one. `described` says that a part shows the description. */
export function useModalDialog(described = false) {
  const dialog = use(ModalDialogContext)
  const setDescribed = dialog?.setDescribed
  useLayoutEffect(() => {
    if (!described) return
    setDescribed?.(true)
    return () => setDescribed?.(false)
  }, [setDescribed, described])
  return dialog
}

export interface ModalDialogProps extends Omit<ComponentPropsWithRef<'dialog'>, 'open' | 'onClose' | 'onCancel' | 'role'> {
  open: boolean
  /** Only asks. The dialog stays until `open` is `false`. */
  onOpenChange: (open: boolean) => void
  role?: 'alertdialog'
  /** Whether a click on the overlay asks to close. */
  dismissOnOutsideClick: boolean
  panelClassName: string
  /** Name for warnings, and what is wrong with the content once it is there. */
  component: string
  getContentIssues: (content: { named: boolean; hasAction: boolean }) => string[]
  ref?: Ref<HTMLDialogElement>
}

/** Keeps the last content while the dialog fades away, so it does not go empty when a product clears its data. */
const Content = memo(
  ({ children, className }: { open: boolean; className: string; children?: ReactNode }) => <div className={className}>{children}</div>,
  (_, next) => !next.open,
)

/**
 * The behavior of a native modal dialog: opening, closing, focus and its name. It has no look.
 * `Modal` and `StatusModal` use it.
 */
export function ModalDialog({
  children, open, onOpenChange, role, dismissOnOutsideClick, panelClassName, component, getContentIssues,
  'aria-label': label, ref, onKeyDown, onMouseDown, onClick, ...attributes
}: ModalDialogProps) {
  const root = useRef<HTMLDialogElement>(null)
  const pressedOutside = useRef(false)
  useImperativeHandle(ref, () => root.current!, [])
  const id = useId()
  const titleId = `${id}-title`
  const descriptionId = `${id}-description`
  const [described, setDescribed] = useState(false)
  // The content stays while the dialog fades away.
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
    if (!open || !mounted) return
    devWarn(component, getContentIssues({
      named: Boolean(label?.trim() || document.getElementById(titleId)?.textContent?.trim()),
      hasAction: Boolean(root.current?.querySelector('button, a[href]')),
    }))
  }, [open, mounted, component, getContentIssues, label, titleId])

  const dismissRef = useRef(onOpenChange)
  useLayoutEffect(() => { dismissRef.current = onOpenChange })
  const context = useMemo<ModalDialogContextValue>(
    () => ({ titleId, descriptionId, setDescribed, dismiss: () => dismissRef.current?.(false) }),
    [titleId, descriptionId],
  )

  return (
    <dialog {...attributes} ref={root} role={role}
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
        if (dismissOnOutsideClick && pressedOutside.current && event.target === event.currentTarget) onOpenChange?.(false)
        pressedOutside.current = false
      }}>
      {mounted && <ModalDialogContext value={context}><Content open={open} className={panelClassName}>{children}</Content></ModalDialogContext>}
    </dialog>
  )
}
