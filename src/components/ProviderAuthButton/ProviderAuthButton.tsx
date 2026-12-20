import { useEffect, useId, useState } from 'react'
import type { ComponentPropsWithRef, MouseEvent, KeyboardEvent } from 'react'
import { cx, devWarn } from '../../internal/devWarn'
import { useLinkComponent } from '../../provider/AdsProvider'
import { providerAuthButtonDefaults as defaults } from './ProviderAuthButton.defaults'
import { providerProfiles } from './ProviderAuthButton.profiles'
import type { AuthProvider } from './ProviderAuthButton.profiles'
import { getProviderAuthButtonIssues, isSafeAuthDestination, managedProviderAuthProps } from './ProviderAuthButton.contract'
import './ProviderAuthButton.css'

export type { AuthProvider } from './ProviderAuthButton.profiles'

interface ProviderAuthButtonCommonProps {
  /** Required identity: apple, x, google, facebook, linkedin, github, or dropbox. Render only the providers your product enables. No default. */
  provider: AuthProvider
  /**
   * Required localized action and provider, such as "Sign in with GitHub" or "Continue with Google".
   * Match the real flow: "Sign in" (existing account), "Sign up" (registration) or "Continue" (either).
   * Also the accessible name and tooltip when iconOnly.
   */
  children: string
  /**
   * Supplementary square control in a visibly labeled provider group. The label appears
   * as a tooltip on hover and focus; Escape dismisses it. Keep the main method labeled.
   * @default false
   */
  iconOnly?: boolean
  /**
   * Fill the form column while keeping a visible label. Ignored with iconOnly.
   * @default false
   */
  fullWidth?: boolean
  /**
   * Unavailable method: blocks activation and leaves the tab order. Point aria-describedby at a
   * visible reason. Use loading, not disabled, for an attempt already running.
   * @default false
   */
  disabled?: boolean
  /** IDs of nearby explanations. Required while disabled; the caller renders the referenced text. */
  'aria-describedby'?: string
}

type ManagedAttributes = 'children' | 'dangerouslySetInnerHTML' | 'role' | 'aria-label' | 'aria-labelledby'
  | 'aria-hidden' | 'aria-disabled' | 'aria-busy' | 'aria-pressed' | 'aria-selected' | 'aria-haspopup'
  | 'color' | 'type' | 'title' | 'tabIndex'

interface ProviderAuthButtonActionBaseProps extends ProviderAuthButtonCommonProps,
  Omit<ComponentPropsWithRef<'button'>, ManagedAttributes> {
  href?: never
  /**
   * Action: required without href, for a popup, SDK call or other in-page start (renders type="button",
   * never submits the email form). The owning flow guards concurrent attempts and handles results.
   */
  onClick: (event: MouseEvent<HTMLButtonElement>) => void
  /**
   * Controlled progress: keeps focus, name and size; blocks repeated activation. Set it before
   * awaiting work and clear it after the result.
   * @default false
   */
  loading?: boolean
  /** Required with loading: a localized stage message such as "Opening GitHub sign-in." No default. */
  loadingMessage?: string
}

/** Action: pass `onClick` (popup or SDK). Renders a native button. */
export type ProviderAuthButtonActionProps = ProviderAuthButtonActionBaseProps & (
  { disabled?: false; loading?: boolean } | { disabled: true; loading?: false; 'aria-describedby': string }
)

/** Navigation: pass `href` (an authentication-start route). Renders an anchor. */
export interface ProviderAuthButtonLinkProps extends ProviderAuthButtonCommonProps,
  Omit<ComponentPropsWithRef<'a'>, ManagedAttributes | 'href' | 'target'> {
  /** HTTP(S) authentication-start route that creates fresh authorization state, such as "/auth/google/start". */
  href: string
  /**
   * Action: required without href, for a popup, SDK call or other in-page start (renders type="button",
   * never submits the email form). Link: optional observer of the native navigation click.
   */
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void
  loading?: never
  loadingMessage?: never
}

// Keep the common interface visible to this project's React docgen parser.
export type ProviderAuthButtonProps = ProviderAuthButtonCommonProps & (
  ProviderAuthButtonActionProps | ProviderAuthButtonLinkProps
)

/**
 * Starts sign-in or registration through a named identity provider. Use on sign-in,
 * sign-up and combined entry screens. The label is `children`; pass `onClick` for a
 * popup/SDK flow or `href` for an authentication-start route.
 *
 * Use Button or LinkButton for sharing, profile links, or connecting an integration
 * such as Dropbox storage. This control does not authenticate, retry, choose scopes or
 * render a provider SDK; the owning flow controls pending state, results and focus.
 * @example
 * ```tsx
 * import { ProviderAuthButton } from '@joseebasanta/agentic-design-system'
 *
 * <ProviderAuthButton provider="google" fullWidth onClick={startGoogle}
 *   loading={pending === 'google'} loadingMessage="Opening Google sign-in.">
 *   Continue with Google
 * </ProviderAuthButton>
 * <ProviderAuthButton provider="apple" href="/auth/apple/start" fullWidth>
 *   Continue with Apple
 * </ProviderAuthButton>
 * ```
 */
export function ProviderAuthButton(props: ProviderAuthButtonProps) {
  devWarn('ProviderAuthButton', getProviderAuthButtonIssues(props as unknown as Record<string, unknown>))
  const LinkComponent = useLinkComponent()
  const raw = { ...(props as unknown as Record<string, unknown>) }
  for (const prop of managedProviderAuthProps) delete raw[prop]
  const {
    provider, children: label, iconOnly = defaults.iconOnly, fullWidth: requestedFullWidth = defaults.fullWidth,
    disabled = defaults.disabled, loading: requestedLoading = defaults.loading, loadingMessage, onClick,
    'aria-describedby': description, className, href, ...nativeProps
  } = raw as unknown as ProviderAuthButtonActionBaseProps & { href?: string }
  const isLink = href !== undefined
  const fullWidth = requestedFullWidth && !iconOnly
  const loading = !isLink && !disabled && requestedLoading
  const unavailable = disabled || (isLink && !isSafeAuthDestination(href))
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
  const profile = providerProfiles[provider] ?? providerProfiles.google
  const blocked = unavailable || loading
  const classes = cx('ads-provider-auth', `ads-provider-auth--${provider}`, iconOnly && 'ads-provider-auth--icon-only',
    fullWidth && 'ads-provider-auth--full-width', className)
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
  if (isLink) {
    const { onClickCapture, onAuxClickCapture, onKeyDownCapture, onKeyUpCapture, ...attributes } = nativeProps as
      Omit<ComponentPropsWithRef<'a'>, ManagedAttributes | 'target'>
    const linkProps = {
      ...attributes,
      className: classes,
      'aria-describedby': describedBy,
      onClickCapture: (event: MouseEvent<HTMLAnchorElement>) => {
        if (blocked) { event.preventDefault(); event.stopPropagation(); return }
        onClickCapture?.(event)
      },
      onClick: (event: MouseEvent<HTMLAnchorElement>) => {
        if (!blocked) (onClick as unknown as ((event: MouseEvent<HTMLAnchorElement>) => void) | undefined)?.(event)
      },
      onAuxClickCapture: (event: MouseEvent<HTMLAnchorElement>) => {
        if (blocked) { event.preventDefault(); event.stopPropagation(); return }
        onAuxClickCapture?.(event)
      },
      onKeyDownCapture: (event: KeyboardEvent<HTMLAnchorElement>) => { guardKey(event); if (!event.defaultPrevented) onKeyDownCapture?.(event) },
      onKeyUpCapture: (event: KeyboardEvent<HTMLAnchorElement>) => { guardKey(event); if (!event.defaultPrevented) onKeyUpCapture?.(event) },
    }
    control = unavailable
      ? <a {...linkProps} role="link" aria-disabled tabIndex={-1}>{content}</a>
      : <LinkComponent {...linkProps} href={href}>{content}</LinkComponent>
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
      onClick={event => { if (!blocked && !event.defaultPrevented) onClick?.(event) }}
      onKeyDownCapture={event => { guardKey(event); if (!event.defaultPrevented) onKeyDownCapture?.(event) }}
      onKeyUpCapture={event => { guardKey(event); if (!event.defaultPrevented) onKeyUpCapture?.(event) }}>
      {content}
    </button>
  }

  return <span className={cx('ads-provider-auth-wrapper', fullWidth && 'ads-provider-auth-wrapper--full-width')}
    onPointerEnter={() => { setTooltipHovered(true); setTooltipDismissed(false) }}
    onPointerLeave={() => setTooltipHovered(false)}
    onFocusCapture={() => { setTooltipFocused(true); setTooltipDismissed(false) }}
    onBlurCapture={() => setTooltipFocused(false)}>
    {control}
    {showTooltip && <span id={tooltipId} role="tooltip" className="ads-provider-auth__tooltip"><span>{label}</span></span>}
    {!isLink && <span className="ads-provider-auth__sr-only" role="status" aria-live="polite" aria-atomic="true">
      {loading ? loadingMessage : ''}
    </span>}
  </span>
}
