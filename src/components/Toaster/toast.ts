import type { AlertProps } from '../Alert'
import { devWarn } from '../../internal/devWarn'
import { getMessageIssues } from './Toaster.contract'
import { maxVisibleMessages, messageDurations } from './Toaster.defaults'

export interface ToastOptions extends Pick<AlertProps, 'status' | 'visualStyle' | 'actions' | 'icon' | 'hideIcon' | 'statusLabel'> {
  /**
   * How long the message stays, in milliseconds. Defaults to 5000 for a toast and 8000 for a
   * notification. Errors and messages with `actions` stay until closed. Pass `Infinity` to keep any other.
   */
  duration?: number
  /** A new message with the same id replaces the one on screen, so repeated saves do not pile up. */
  id?: string
}

export interface NotificationOptions extends ToastOptions {
  /** One or two lines of detail under the title. */
  description?: string
}

/** Closes the message. Safe to call when it is already closed. */
export type DismissMessage = () => void

export type MessageKind = 'toast' | 'notification'

export interface Message {
  key: string
  kind: MessageKind
  title: string
  options: NotificationOptions
  duration: number
  /** The exit animation is running. */
  leaving: boolean
}

// One queue for the app, so any code can send a message: components, API clients, agent runs.
const none: readonly Message[] = []
let messages = none
let toasters = 0
let count = 0
const listeners = new Set<() => void>()

function update(next: readonly Message[]) {
  messages = next
  for (const listener of listeners) listener()
}

/** Newest messages of a kind, oldest first, plus the ones still animating out. */
export function visibleMessages(all: readonly Message[], kind: MessageKind) {
  const ofKind = all.filter((message) => message.kind === kind)
  const shown = ofKind.filter((message) => !message.leaving).slice(-maxVisibleMessages)
  return ofKind.filter((message) => message.leaving || shown.includes(message))
}

export function dismissMessage(key: string) {
  const message = messages.find((item) => item.key === key)
  if (!message || message.leaving) return
  if (toasters && visibleMessages(messages, message.kind).includes(message)) {
    update(messages.map((item) => item === message ? { ...item, leaving: true } : item))
  } else {
    removeMessage(key)
  }
}

export function removeMessage(key: string) {
  update(messages.filter((message) => message.key !== key))
}

function send(kind: MessageKind, title: string, options: NotificationOptions): DismissMessage {
  devWarn('Toaster', getMessageIssues(kind, title, options))
  // On a server the queue would be shared by every request.
  if (typeof window === 'undefined') return () => {}

  const key = String(++count)
  const stays = options.status === 'error' || (options.actions !== undefined && options.actions !== null)
  const message: Message = {
    key, kind, title, options, leaving: false,
    duration: options.duration ?? (stays ? Infinity : messageDurations[kind]),
  }
  const replaced = options.id === undefined ? undefined
    : messages.find((item) => item.kind === kind && item.options.id === options.id && !item.leaving)
  update(replaced ? messages.map((item) => item === replaced ? message : item) : [...messages, message])

  // Over the limit, the oldest timed message leaves. The ones that must stay wait for room.
  const open = messages.filter((item) => item.kind === kind && !item.leaving)
  const oldest = open.find((item) => item.duration !== Infinity && item !== message)
  if (open.length > maxVisibleMessages && oldest) dismissMessage(oldest.key)

  if (!toasters) {
    setTimeout(() => {
      if (!toasters && messages.length) devWarn('Toaster', ['toast() and notify() need <Toaster /> once at the app root. Nothing is shown without it.'])
    }, 1000)
  }
  return () => dismissMessage(key)
}

/**
 * Shows a short confirmation at the bottom center, such as "Changes saved."
 * Returns a function that closes it.
 * @example
 * ```tsx
 * toast('Changes saved.', { status: 'success' })
 * ```
 */
export function toast(message: string, options: ToastOptions = {}): DismissMessage {
  return send('toast', message, options)
}

/**
 * Shows a larger message in a corner, for news the person did not just ask for:
 * a payment arrived, an agent finished. Returns a function that closes it.
 * @example
 * ```tsx
 * notify('Payment received', {
 *   status: 'success',
 *   description: 'Premium services are unlocked.',
 *   actions: <LinkButton href="/billing">See transaction</LinkButton>,
 * })
 * ```
 */
export function notify(title: string, options: NotificationOptions = {}): DismissMessage {
  return send('notification', title, options)
}

export const messageStore = {
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => { listeners.delete(listener) }
  },
  get: () => messages,
  getServer: () => none,
  /** Counts mounted Toasters. Messages are cleared when the last one unmounts. */
  mount() {
    toasters++
    if (toasters > 1) devWarn('Toaster', ['is on the page more than once, so every message shows twice. Render it once at the app root.'])
    return () => {
      toasters--
      // Strict Mode unmounts and mounts again at once; wait to see if that happens.
      queueMicrotask(() => { if (!toasters) update(none) })
    }
  },
}
