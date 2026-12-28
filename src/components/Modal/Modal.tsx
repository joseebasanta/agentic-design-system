import { useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import type { ComponentPropsWithRef, ReactNode, Ref } from 'react'
import { Icon } from '../../icons'
import { cx, devWarn } from '../../internal/devWarn'
import { ModalDialog, useModalDialog } from '../../internal/ModalDialog'
import { alertStatusIcons } from '../Alert/Alert.defaults'
import { CompactButton } from '../CompactButton'
import { modalFooterDefaults, modalHeaderDefaults, statusModalDefaults } from './Modal.defaults'
import {
  getModalBodyIssues, getModalContentIssues, getModalFooterIssues, getModalHeaderIssues, getModalIssues,
  getStatusModalContentIssues, getStatusModalIssues, modalStatuses,
} from './Modal.contract'
import './Modal.css'

/** What it is about. Each status has a fixed icon and color. */
export type ModalStatus = 'error' | 'warning' | 'success' | 'information'
export type StatusModalAlign = 'start' | 'center'

type DialogProps = Omit<ComponentPropsWithRef<'dialog'>, 'children' | 'open' | 'role' | 'onClose' | 'onCancel' | 'title'>

export interface ModalProps extends DialogProps {
  /** `ModalHeader` first, then `ModalBody`, and `ModalFooter` if there is something to do. */
  children?: ReactNode
  /** Whether the modal is open. */
  open: boolean
  /**
   * Runs with `false` on Escape, the close button and a click outside. It only asks: the modal
   * stays until `open` is `false`, so you can first ask people about unsaved changes.
   */
  onOpenChange: (open: boolean) => void
  /** Name for screen readers. Only needed without a `ModalHeader`, whose title is the name. */
  'aria-label'?: string
  /** The `<dialog>`. */
  ref?: Ref<HTMLDialogElement>
}

export interface ModalHeaderProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'title'> {
  /** What the modal is about, in a few words: "Verify your email". Screen readers say it when the modal opens. */
  title: string
  /** One short sentence below the title. It makes the header taller. */
  description?: string
  /** Decorative icon before the title: `<Icon name="settings-2-line" />`. With a description it gets a circle. */
  leadingIcon?: ReactNode
  /**
   * A colored icon instead of `leadingIcon`, when the content is about a problem or a result. The
   * title must say it too, because screen readers skip the icon.
   */
  status?: ModalStatus
  /**
   * Name of the close button for screen readers.
   * @default 'Close'
   */
  dismissLabel?: string
}

export interface ModalBodyProps extends Omit<ComponentPropsWithRef<'div'>, 'role' | 'tabIndex'> {
  /** The content, with 20 px around it and between its parts. This is what scrolls. */
  children?: ReactNode
}

export interface ModalFooterProps extends ComponentPropsWithRef<'div'> {
  /** One or two `Button`s with `size="small"`. Put the main one last, and only one `visualStyle="filled"`. */
  children: ReactNode
  /** What belongs next to the buttons: a `Checkbox`, a `LinkButton`, or a short text with an `Icon` before it. */
  leadingContent?: ReactNode
  /**
   * The buttons share the width. With `false`, or with `leadingContent`, they sit at the end.
   * @default true
   */
  fullWidth?: boolean
}

export interface StatusModalProps extends Omit<DialogProps, 'aria-label'> {
  /** A `ModalFooter` with one or two buttons. It is the only way to answer, because there is no close button. */
  children: ReactNode
  /** Whether the modal is open. */
  open: boolean
  /**
   * Runs with `false` on Escape, and on a click outside for `success` and `information`. It only
   * asks: the modal stays until `open` is `false`.
   */
  onOpenChange: (open: boolean) => void
  /**
   * Sets the icon and the color. With `error` and `warning`, screen readers announce it as an alert,
   * and a click outside does not close it.
   */
  status: ModalStatus
  /** The question or the news: "Delete this project?", "Payment received". */
  title: string
  /** What happens next, in one or two lines: "You can't undo this." */
  description: ReactNode
  /**
   * `center` puts the icon above centered text, for news without a question.
   * @default 'start'
   */
  align?: StatusModalAlign
  /** The `<dialog>`. */
  ref?: Ref<HTMLDialogElement>
}

const withoutSize = (props: object) => {
  const attributes: Record<string, unknown> = { ...props }
  delete attributes.size
  return attributes
}

/**
 * A small window over the page for one short task or question. People finish it or close it, and
 * are back where they were. It is a native modal dialog: Escape closes it, and focus goes back.
 * @example
 * ```tsx
 * import { Button, Modal, ModalBody, ModalFooter, ModalHeader, TextInput } from '@joseebasanta/agentic-design-system'
 *
 * <Modal open={open} onOpenChange={setOpen}>
 *   <ModalHeader title="Rename project" />
 *   <ModalBody><TextInput label="Name" autoFocus /></ModalBody>
 *   <ModalFooter>
 *     <Button size="small" appearance="neutral" visualStyle="stroke" onClick={close}>Cancel</Button>
 *     <Button size="small" onClick={save}>Save name</Button>
 *   </ModalFooter>
 * </Modal>
 * ```
 */
export function Modal(props: ModalProps) {
  const { children, open = false, onOpenChange, className, ...rest } = props
  devWarn('Modal', getModalIssues(props))
  return (
    <ModalDialog {...withoutSize(rest)} open={open} onOpenChange={onOpenChange} dismissOnOutsideClick
      className={cx('ads-modal', className)} panelClassName="ads-modal__panel" component="Modal" getContentIssues={getModalContentIssues}>
      {children}
    </ModalDialog>
  )
}

/**
 * The top of a Modal: its title and the close button. It stays in place while the body scrolls.
 * @example
 * ```tsx
 * import { Icon, ModalHeader } from '@joseebasanta/agentic-design-system'
 *
 * <ModalHeader title="Notifications" description="Choose what we email you about." leadingIcon={<Icon name="notification-line" />} />
 * ```
 */
export function ModalHeader(props: ModalHeaderProps) {
  const { title, description, leadingIcon, status, dismissLabel = modalHeaderDefaults.dismissLabel, className, ...rest } = props
  const described = Boolean(description)
  const modal = useModalDialog(described)
  devWarn('ModalHeader', getModalHeaderIssues(props as { title?: unknown }, modal !== null))
  const attributes: Record<string, unknown> = { ...rest }
  delete attributes.onDismiss
  const known = status && modalStatuses.includes(status) ? status : undefined
  const icon = known ? <Icon name={alertStatusIcons[known]} /> : leadingIcon

  return (
    <div {...attributes} className={cx('ads-modal-header', described && 'ads-modal-header--large', known && `ads-modal--${known}`, className)}>
      {icon && <span aria-hidden="true" className="ads-modal-header__icon">{icon}</span>}
      <div className="ads-modal-header__text">
        <h2 id={modal?.titleId} className="ads-type-label-sm">{title}</h2>
        {description && <p id={modal?.descriptionId} className="ads-type-paragraph-xs">{description}</p>}
      </div>
      <CompactButton aria-label={dismissLabel} icon={<Icon name="close-line" />} visualStyle="ghost" size="large"
        className="ads-modal-header__close" onClick={() => modal?.dismiss()} />
    </div>
  )
}

/**
 * The part of a Modal between the header and the footer. It scrolls when the content does not fit.
 * @example
 * ```tsx
 * import { ModalBody, TextInput } from '@joseebasanta/agentic-design-system'
 *
 * <ModalBody><TextInput label="Email" type="email" /></ModalBody>
 * ```
 */
export function ModalBody({ children, className, ref, ...attributes }: ModalBodyProps) {
  const modal = useModalDialog()
  devWarn('ModalBody', getModalBodyIssues(modal !== null))
  const root = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => root.current!, [])
  const [scrolls, setScrolls] = useState(false)

  // When the content does not fit, the keyboard needs a place to scroll it from.
  useLayoutEffect(() => {
    const body = root.current!
    const observer = new ResizeObserver(() => setScrolls(body.scrollHeight > body.clientHeight + 1))
    observer.observe(body)
    observer.observe(body.firstElementChild!)
    return () => observer.disconnect()
  }, [])

  return (
    <div {...attributes} ref={root} className={cx('ads-modal-body', className)}
      {...(scrolls && { role: 'region', tabIndex: 0, 'aria-labelledby': attributes['aria-labelledby'] ?? (attributes['aria-label'] ? undefined : modal?.titleId) })}>
      <div className="ads-modal-body__content ads-type-paragraph-sm">{children}</div>
    </div>
  )
}

/**
 * The buttons at the bottom of a Modal or a StatusModal. They stay in view while the body scrolls.
 * @example
 * ```tsx
 * import { Button, ModalFooter } from '@joseebasanta/agentic-design-system'
 *
 * <ModalFooter>
 *   <Button size="small" appearance="neutral" visualStyle="stroke" onClick={close}>Cancel</Button>
 *   <Button size="small" onClick={save}>Save changes</Button>
 * </ModalFooter>
 * ```
 */
export function ModalFooter(props: ModalFooterProps) {
  const { children, leadingContent, fullWidth = modalFooterDefaults.fullWidth, className, ...attributes } = props
  devWarn('ModalFooter', getModalFooterIssues(props, useModalDialog() !== null))
  return (
    <div {...attributes} className={cx('ads-modal-footer', fullWidth && !leadingContent && 'ads-modal-footer--full-width', className)}>
      {leadingContent && <div className="ads-modal-footer__leading ads-type-paragraph-sm">{leadingContent}</div>}
      <div className="ads-modal-footer__buttons">{children}</div>
    </div>
  )
}

function StatusMessage({ status, title, description, align }: Pick<StatusModalProps, 'status' | 'title' | 'description' | 'align'>) {
  const modal = useModalDialog(Boolean(description))
  return (
    <div className={cx('ads-status-modal__message', align === 'center' && 'ads-status-modal__message--center', `ads-modal--${status}`)}>
      <span aria-hidden="true" className="ads-status-modal__icon"><Icon name={alertStatusIcons[status]} size={24} /></span>
      <div className="ads-status-modal__text">
        <h2 id={modal?.titleId} className="ads-type-label-md">{title}</h2>
        {description && <div id={modal?.descriptionId} className="ads-type-paragraph-sm ads-status-modal__description">{description}</div>}
      </div>
    </div>
  )
}

/**
 * A message in the middle of the window that people must answer: confirm something that cannot be
 * undone, or see an important result. For anything smaller, use an Alert or a toast.
 * @example
 * ```tsx
 * import { Button, ModalFooter, StatusModal } from '@joseebasanta/agentic-design-system'
 *
 * <StatusModal open={open} onOpenChange={setOpen} status="error"
 *   title="Delete this project?" description="Its 24 files are deleted too. You can't undo this.">
 *   <ModalFooter>
 *     <Button size="small" appearance="neutral" visualStyle="stroke" autoFocus onClick={close}>Cancel</Button>
 *     <Button size="small" appearance="error" onClick={remove}>Delete project</Button>
 *   </ModalFooter>
 * </StatusModal>
 * ```
 */
export function StatusModal(props: StatusModalProps) {
  const { children, open = false, onOpenChange, status, title, description, align = statusModalDefaults.align, className, ...rest } = props
  devWarn('StatusModal', getStatusModalIssues(props))
  const shown = modalStatuses.includes(status) ? status : 'information'
  const urgent = shown === 'error' || shown === 'warning'
  return (
    <ModalDialog {...withoutSize(rest)} aria-label={undefined} open={open} onOpenChange={onOpenChange}
      role={urgent ? 'alertdialog' : undefined} dismissOnOutsideClick={!urgent}
      className={cx('ads-modal ads-status-modal', className)} panelClassName="ads-modal__panel" component="StatusModal" getContentIssues={getStatusModalContentIssues}>
      <StatusMessage status={shown} title={title} description={description} align={align} />
      {children}
    </ModalDialog>
  )
}
