import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { ComponentPropsWithRef, FocusEvent, KeyboardEvent } from 'react'
import { Alert } from '../Alert'
import { cx, devWarn } from '../../internal/devWarn'
import { toasterDefaults } from './Toaster.defaults'
import { getToasterIssues } from './Toaster.contract'
import { dismissMessage, messageStore, removeMessage, visibleMessages } from './toast'
import type { Message } from './toast'
import './Toaster.css'

/** Start and end follow the reading direction: end is right in English and left in Arabic. */
export type NotificationPosition = 'bottom-end' | 'bottom-start' | 'top-end' | 'top-start'

export interface ToasterProps extends Omit<ComponentPropsWithRef<'section'>, 'children' | 'aria-label' | 'aria-live'> {
  /**
   * Name of the message area for screen readers. Translate it.
   * @default 'Notifications'
   */
  label?: string
  /**
   * Accessible name of every close button. Translate it.
   * @default 'Dismiss'
   */
  dismissLabel?: string
  /**
   * Corner for `notify()` messages. Change it when that corner is taken, for example by a chat
   * button. Toasts are always at the bottom center.
   * @default 'bottom-end'
   */
  notificationPosition?: NotificationPosition
}

interface MessageItemProps {
  /** The message to show. */
  message: Message
  /** Stops the timer. */
  paused: boolean
  /** Accessible name of the close button. */
  dismissLabel: string
  /** Called when the message goes away while it holds focus. */
  onFocusLost: (key: string) => void
  /** Reports the pointer entering (true) or leaving (false). */
  onHover: (key: string, inside: boolean) => void
}

// Browsers run a longer setTimeout at once. Infinity is also above it.
const maxTimeout = 0x7fffffff

function MessageItem({ message, paused, dismissLabel, onFocusLost, onHover }: MessageItemProps) {
  const { key, kind, title, duration, leaving } = message
  const { status, visualStyle = 'stroke', actions, icon, hideIcon, statusLabel, description } = message.options
  const element = useRef<HTMLLIElement>(null)

  // Leaving a pause starts the full time again, so nothing disappears right after it was read.
  useEffect(() => {
    if (paused || leaving || duration > maxTimeout) return
    const timer = setTimeout(() => dismissMessage(key), duration)
    return () => clearTimeout(timer)
  }, [key, duration, paused, leaving])

  useLayoutEffect(() => {
    const item = element.current
    if (!leaving || !item) return
    if (item.contains(document.activeElement)) onFocusLost(key)
    const animations = item.getAnimations?.() ?? []
    void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => removeMessage(key))
  }, [key, leaving, onFocusLost])

  // A replaced message, or one pushed out by newer ones, is removed without leaving first.
  useLayoutEffect(() => {
    const item = element.current
    return () => {
      if (item?.contains(document.activeElement)) queueMicrotask(() => onFocusLost(key))
    }
  }, [key, onFocusLost])

  return (
    <li ref={element} tabIndex={-1} data-message={key} inert={leaving}
      className={cx('ads-toaster__message', leaving && 'ads-toaster__message--leaving')}
      onPointerEnter={() => onHover(key, true)} onPointerLeave={() => onHover(key, false)}>
      <div className="ads-toaster__space">
        <Alert className="ads-toaster__card" size={kind === 'toast' ? 'small' : 'large'}
          title={kind === 'toast' ? undefined : title}
          status={status} visualStyle={visualStyle} actions={actions} icon={icon} hideIcon={hideIcon} statusLabel={statusLabel}
          dismissLabel={dismissLabel} onDismiss={() => dismissMessage(key)}>
          {kind === 'toast' ? title : description}
        </Alert>
      </div>
    </li>
  )
}

const subscribeToVisibility = (listener: () => void) => {
  document.addEventListener('visibilitychange', listener)
  return () => document.removeEventListener('visibilitychange', listener)
}

/**
 * Shows short floating messages. Render it once at the app root, then call `toast()` to
 * confirm what the person just did, or `notify()` for news they did not ask for.
 * @example
 * ```tsx
 * import { Toaster, toast, notify, LinkButton } from '@joseebasanta/agentic-design-system'
 *
 * // Once, at the app root
 * <App />
 * <Toaster />
 *
 * // Anywhere: components, API clients, agent runs
 * toast('Changes saved.', { status: 'success' })
 * notify('Your report is ready', {
 *   status: 'success',
 *   description: '12 sources, with a summary.',
 *   actions: <LinkButton href="/reports/12">Open report</LinkButton>,
 * })
 * ```
 */
export function Toaster(props: ToasterProps) {
  const {
    label = toasterDefaults.label,
    dismissLabel = toasterDefaults.dismissLabel,
    notificationPosition = toasterDefaults.notificationPosition,
    className,
    onFocus,
    onBlur,
    onKeyDown,
    ...attributes
  } = props
  devWarn('Toaster', getToasterIssues(props))

  const messages = useSyncExternalStore(messageStore.subscribe, messageStore.get, messageStore.getServer)
  const pageHidden = useSyncExternalStore(subscribeToVisibility, () => document.hidden, () => false)
  const [hovered, setHovered] = useState<string | null>(null)
  const [focused, setFocused] = useState<string | null>(null)
  const layout = useRef<HTMLDivElement>(null)
  const returnFocusTo = useRef<HTMLElement | null>(null)

  useEffect(() => messageStore.mount(), [])

  const toasts = visibleMessages(messages, 'toast')
  const notifications = visibleMessages(messages, 'notification')
  // The newest message stays closest to the screen edge.
  if (notificationPosition.startsWith('top')) notifications.reverse()
  // Compare with the open messages: one that closes under the pointer never reports it leaving.
  const paused = pageHidden || [...toasts, ...notifications].some(({ key, leaving }) => !leaving && (key === hovered || key === focused))

  /** Focuses the newest open message, except `not`. Returns false when there is none. */
  const focusNewest = useCallback((not?: string) => {
    const items = [...layout.current?.querySelectorAll<HTMLElement>('[data-message]:not([inert])') ?? []]
      .filter((item) => item.dataset.message !== not)
      .sort((a, b) => Number(b.dataset.message) - Number(a.dataset.message))
    items[0]?.focus()
    return items.length > 0
  }, [])

  const handleFocusLost = useCallback((key: string) => {
    if (!focusNewest(key)) returnFocusTo.current?.focus()
  }, [focusNewest])

  const handleHover = useCallback((key: string, inside: boolean) => {
    setHovered((current) => inside ? key : current === key ? null : current)
  }, [])

  const hasMessages = messages.length > 0
  useEffect(() => {
    if (!hasMessages) return
    const listener = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'F8' && focusNewest()) event.preventDefault()
    }
    document.addEventListener('keydown', listener)
    return () => document.removeEventListener('keydown', listener)
  }, [hasMessages, focusNewest])

  const messageOf = (target: EventTarget) => (target as Element).closest<HTMLElement>('[data-message]')?.dataset.message

  const handleFocus = (event: FocusEvent<HTMLElement>) => {
    onFocus?.(event)
    setFocused(messageOf(event.target) ?? null)
    const from = event.relatedTarget
    if (from instanceof HTMLElement && !event.currentTarget.contains(from)) returnFocusTo.current = from
  }
  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    onBlur?.(event)
    if (!event.currentTarget.contains(event.relatedTarget)) setFocused(null)
  }
  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event)
    const key = messageOf(event.target)
    if (event.key !== 'Escape' || event.defaultPrevented || !key) return
    // Close the message only, not a dialog or menu that also listens for Escape.
    event.stopPropagation()
    dismissMessage(key)
  }

  const item = (message: Message) => (
    <MessageItem key={message.key} message={message} paused={paused} dismissLabel={dismissLabel}
      onFocusLost={handleFocusLost} onHover={handleHover} />
  )

  // The live region is always on the page, so screen readers announce what is added to it.
  return (
    <section {...attributes} aria-label={label} aria-live="polite" aria-relevant="additions" aria-atomic="false"
      className={cx('ads-toaster', className)} onFocus={handleFocus} onBlur={handleBlur} onKeyDown={handleKeyDown}>
      <div ref={layout} className="ads-toaster__layout">
        <ol className={cx('ads-toaster__list', 'ads-toaster__list--notifications', `ads-toaster__list--${notificationPosition}`)}>
          {notifications.map(item)}
        </ol>
        <ol className="ads-toaster__list ads-toaster__list--toasts">{toasts.map(item)}</ol>
      </div>
    </section>
  )
}
