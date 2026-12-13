import { useEffect, useId, useState } from 'react'
import type { ComponentPropsWithRef, MouseEvent, KeyboardEvent } from 'react'
import { providerAuthButtonDefaults as defaults } from './ProviderAuthButton.defaults'
import { providerProfiles } from './ProviderAuthButton.profiles'
import type { AuthProvider } from './ProviderAuthButton.profiles'
import { validateProviderAuthButtonProps } from './ProviderAuthButton.contract'
import './ProviderAuthButton.css'

export type { AuthProvider } from './ProviderAuthButton.profiles'

interface ProviderAuthButtonCommonProps {
  /** Required identity: apple, x, google, facebook, linkedin, github, or dropbox. Use the product-enabled subset; no default. */
  provider: AuthProvider
  /**
   * Required localized authentication action and provider, such as "Sign in with GitHub".
   * Match the actual sign-in, registration, or combined flow and provider wording.
   * Also supplies the accessible name and tooltip for icon-only controls. No placeholder default.
   */
  label: string
  /** Native action button or authentication-start anchor. Select from the real integration. @default 'action' */
  behavior?: 'action' | 'navigation'
  /** Required for action only. Opens a popup/SDK or local operation; the owner guards concurrent work and handles results. */
  onAction?: (event: MouseEvent<HTMLButtonElement>) => void
  /** Required for navigation only. Use a real HTTP(S) authentication-start route that creates fresh authorization state. */
  href?: string
  /**
   * Supplementary square control in a visibly labeled provider group. The full label
   * appears on hover and keyboard focus; Escape dismisses it. Keep primary entry labeled.
   * @default false
   */
  iconOnly?: boolean
  /** Fill the form column while keeping a visible label. Cannot combine with iconOnly. @default false */
  fullWidth?: boolean
  /**
   * Unavailable method: blocks all activation and leaves the tab order. Connect a visible
   * reason with aria-describedby. Use loading for an attempt already running, not disabled.
   * @default false
   */
  disabled?: boolean
  /**
   * Controlled action progress: keeps focusability, name, and dimensions; blocks repeated activation.
   * The owner sets it before awaiting work and clears it after the result. Cannot combine with disabled or navigation.
   * @default false
   */
  loading?: boolean
  /** Required localized stage message while loading, such as "Opening GitHub sign-in." There is no default message. */
  loadingMessage?: string
  /** IDs of nearby explanations. Required while disabled; the caller renders the referenced content. */
  'aria-describedby'?: string
}

type ManagedAttributes = 'children' | 'dangerouslySetInnerHTML' | 'role' | 'aria-label' | 'aria-labelledby'
  | 'aria-hidden' | 'aria-disabled' | 'aria-busy' | 'aria-pressed' | 'aria-selected' | 'aria-haspopup'
  | 'color' | 'style' | 'className' | 'type' | 'title' | 'tabIndex'

interface ActionProps extends ProviderAuthButtonCommonProps,
  Omit<ComponentPropsWithRef<'button'>, ManagedAttributes | 'onClick'> {
  behavior?: 'action'
  onAction: (event: MouseEvent<HTMLButtonElement>) => void
  href?: never
  loading?: boolean
  loadingMessage?: string
}

export type ProviderAuthButtonActionProps = ActionProps & (
  { disabled?: false; loading?: boolean } | { disabled: true; loading?: false; 'aria-describedby': string }
)

export interface ProviderAuthButtonNavigationProps extends ProviderAuthButtonCommonProps,
  Omit<ComponentPropsWithRef<'a'>, ManagedAttributes | 'href' | 'target'> {
  behavior: 'navigation'
  href: string
  onAction?: never
  loading?: never
  loadingMessage?: never
}

// Keep the common interface visible to this project's React docgen parser.
export type ProviderAuthButtonProps = ProviderAuthButtonCommonProps & (
  ProviderAuthButtonActionProps | ProviderAuthButtonNavigationProps
)

/**
 * Starts authentication to this product through an explicitly named identity provider.
 * Use on sign-in, registration, and combined entry screens; choose wording from the real flow.
 * Use Button/LinkButton for sharing, profile navigation, or connecting an integration.
 *
 * The standard provider profile follows the inherited Light/Dark theme. Labels wrap above
 * a 44 px minimum; icon-only targets remain square. Provider and label have no defaults.
 * This control does not authenticate, create accounts, retry, choose scopes, or render an SDK.
 * The owning flow controls pending/results, provider availability, and focus after context changes.
 * @example
 * ```tsx
 * <ProviderAuthButton provider="github" label="Sign in with GitHub" onAction={startSignIn}
 *   loading={pending} loadingMessage="Opening GitHub sign-in." />
 * ```
 * @example
 * ```tsx
 * <ProviderAuthButton provider="google" label="Continue with Google"
 *   behavior="navigation" href="/auth/google/start" fullWidth />
 * ```
 */
export function ProviderAuthButton(props: ProviderAuthButtonProps) {
  validateProviderAuthButtonProps(props as unknown as Record<string, unknown>)
  const {
    provider, label, behavior = defaults.behavior, iconOnly = defaults.iconOnly,
    fullWidth = defaults.fullWidth, disabled = defaults.disabled, loading = defaults.loading,
    loadingMessage, onAction, 'aria-describedby': description, ...nativeProps
  } = props
  const [tooltipHovered, setTooltipHovered] = useState(false)
  const [tooltipFocused, setTooltipFocused] = useState(false)
  const [tooltipDismissed, setTooltipDismissed] = useState(false)
  const tooltipId = useId()
  const showTooltip = iconOnly && (tooltipHovered || tooltipFocused) && !tooltipDismissed
  useEffect(() => {
    if (!showTooltip) return
    // Hover may reveal a tooltip while keyboard focus is elsewhere.
    const dismiss = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setTooltipDismissed(true)
      event.preventDefault()
      event.stopPropagation()
    }
    document.addEventListener('keydown', dismiss, true)
    return () => document.removeEventListener('keydown', dismiss, true)
  }, [showTooltip])
  const profile = providerProfiles[provider]
  const blocked = disabled || loading
  const classes = ['ads-provider-auth', `ads-provider-auth--${provider}`, iconOnly && 'ads-provider-auth--icon-only',
    fullWidth && 'ads-provider-auth--full-width'].filter(Boolean).join(' ')
  const describedBy = [description, showTooltip && tooltipId].filter(Boolean).join(' ') || undefined

  function guardKey(event: KeyboardEvent<HTMLButtonElement | HTMLAnchorElement>) {
    if (event.key === 'Escape' && showTooltip) {
      setTooltipDismissed(true)
      event.preventDefault()
      event.stopPropagation()
    }
    if (blocked && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault()
      event.stopPropagation()
    }
  }

  const content = <>
    <span className="ads-provider-auth__content">
      <span className="ads-provider-auth__mark" aria-hidden="true">
        <img className="ads-provider-auth__mark-light" src={profile.light} alt="" />
        <img className="ads-provider-auth__mark-dark" src={profile.dark} alt="" />
      </span>
      <span className={iconOnly ? 'ads-provider-auth__sr-only' : 'ads-provider-auth__label'}>{label}</span>
    </span>
    {loading && <span className="ads-provider-auth__spinner" aria-hidden="true" />}
  </>

  let control
  if (behavior === 'navigation') {
    const { href, onClickCapture, onAuxClickCapture, onKeyDownCapture, onKeyUpCapture, ...attributes } = nativeProps as
      Omit<ComponentPropsWithRef<'a'>, ManagedAttributes | 'target'>
    control = <a {...attributes} className={classes} href={disabled ? undefined : href}
      role={disabled ? 'link' : undefined} aria-disabled={disabled || undefined}
      aria-describedby={describedBy} tabIndex={disabled ? -1 : undefined}
      onClickCapture={event => {
        if (blocked) { event.preventDefault(); event.stopPropagation(); return }
        onClickCapture?.(event)
      }}
      onAuxClickCapture={event => {
        if (blocked) { event.preventDefault(); event.stopPropagation(); return }
        onAuxClickCapture?.(event)
      }}
      onKeyDownCapture={event => { guardKey(event); if (!event.defaultPrevented) onKeyDownCapture?.(event) }}
      onKeyUpCapture={event => { guardKey(event); if (!event.defaultPrevented) onKeyUpCapture?.(event) }}>
      {content}
    </a>
  } else {
    const { onClickCapture, onKeyDownCapture, onKeyUpCapture, ...attributes } = nativeProps as
      Omit<ComponentPropsWithRef<'button'>, ManagedAttributes | 'onClick'>
    control = <button {...attributes} type="button" className={classes} disabled={disabled}
      aria-disabled={loading || undefined} aria-busy={loading || undefined} aria-describedby={describedBy}
      data-loading={loading ? '' : undefined}
      onClickCapture={event => {
        if (blocked) { event.preventDefault(); event.stopPropagation(); return }
        onClickCapture?.(event)
      }}
      onClick={event => { if (!blocked && !event.defaultPrevented) onAction?.(event) }}
      onKeyDownCapture={event => { guardKey(event); if (!event.defaultPrevented) onKeyDownCapture?.(event) }}
      onKeyUpCapture={event => { guardKey(event); if (!event.defaultPrevented) onKeyUpCapture?.(event) }}>
      {content}
    </button>
  }

  return <span className={`ads-provider-auth-wrapper${fullWidth ? ' ads-provider-auth-wrapper--full-width' : ''}`}
    onPointerEnter={() => { setTooltipHovered(true); setTooltipDismissed(false) }}
    onPointerLeave={() => setTooltipHovered(false)}
    onFocusCapture={() => { setTooltipFocused(true); setTooltipDismissed(false) }}
    onBlurCapture={() => setTooltipFocused(false)}>
    {control}
    {showTooltip && <span id={tooltipId} role="tooltip" className="ads-provider-auth__tooltip"><span>{label}</span></span>}
    {behavior === 'action' && <span className="ads-provider-auth__sr-only" role="status" aria-live="polite" aria-atomic="true">
      {loading ? loadingMessage : ''}
    </span>}
  </span>
}
