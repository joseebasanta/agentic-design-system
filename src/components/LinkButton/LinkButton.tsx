import type { ComponentPropsWithRef, KeyboardEvent, MouseEvent, ReactNode } from 'react'
import { cx, devWarn } from '../../internal/devWarn'
import { useLinkComponent } from '../../provider/AdsProvider'
import { linkButtonDefaults } from './LinkButton.defaults'
import { getLinkButtonIssues } from './LinkButton.contract'
import './LinkButton.css'

/**
 * primary: discoverable contextual interaction (default). neutral: auxiliary,
 * where the layout already signals interactivity. strong: neutral with higher
 * contrast. error: destructive action (actions only). inverse: on an approved
 * dark surface.
 */
export type LinkButtonAppearance = 'primary' | 'neutral' | 'strong' | 'error' | 'inverse'
export type LinkButtonSize = 'medium' | 'small'

interface LinkButtonCommonProps {
  /** Required visible text label naming the destination or action, such as "Compare plans". Icons stay decorative. */
  children: string
  /**
   * Primary makes contextual interactions discoverable; neutral is auxiliary;
   * strong is neutral with higher contrast. Error is for destructive actions only.
   * Inverse requires an approved dark surface. A failed request never changes it.
   * @default 'primary'
   */
  appearance?: LinkButtonAppearance
  /**
   * Medium uses the label-sm role (14/20 px) and 20 px icons; small uses
   * label-xs (12/16 px) and 16 px icons. Both keep a 24 px minimum target.
   * @default 'medium'
   */
  size?: LinkButtonSize
  /**
   * `always` keeps the label underlined; use it inside sentences.
   * `interaction` underlines on hover and focus; use it only where the layout
   * already signals interactivity. Disabled controls remove the underline.
   * @default 'always'
   */
  underline?: 'always' | 'interaction'
  /** Optional decorative icon before the label: `<Icon size={20} />` for medium, 16 for small. */
  leadingIcon?: ReactNode
  /** Optional decorative icon after the label: `<Icon size={20} />` for medium, 16 for small. */
  trailingIcon?: ReactNode
  /**
   * Prevents activation and removes the control from the tab order. A disabled
   * link also drops its href so browser menus and modified clicks cannot navigate.
   * Explain the reason nearby. Use loading for an action already running.
   * @default false
   */
  disabled?: boolean
}

type ManagedAttributes = 'children' | 'dangerouslySetInnerHTML' | 'color' | 'role'
  | 'aria-label' | 'aria-labelledby' | 'aria-disabled' | 'aria-busy'

/** Navigation: pass `href`. Renders an anchor (or the AdsProvider link component). */
export interface LinkButtonLinkProps extends LinkButtonCommonProps,
  Omit<ComponentPropsWithRef<'a'>, ManagedAttributes | 'href'> {
  /** Real destination. Its presence makes this a link; omit it for an action. */
  href: string
  /** Links support primary, neutral, strong and inverse. */
  appearance?: Exclude<LinkButtonAppearance, 'error'>
  loading?: never
  loadingMessage?: never
  type?: never
}

interface LinkButtonActionBaseProps extends LinkButtonCommonProps,
  Omit<ComponentPropsWithRef<'button'>, ManagedAttributes> {
  href?: never
  /** Required action handler. Its presence without href makes this a native button. A returned Promise does not enable loading. */
  onClick: (event: MouseEvent<HTMLButtonElement>) => void
  /**
   * Controlled progress for an action. Blocks repeated activation, keeps focus and
   * accessible name, and overlays a spinner without changing dimensions. Set it
   * before awaiting work; the owning flow reports results.
   * @default false
   */
  loading?: boolean
  /**
   * Polite progress announcement while loading. Translate it and make it specific,
   * such as "Resending your sign-in link."
   * @default 'Action in progress.'
   */
  loadingMessage?: string
  /**
   * Native button type. Opt into submit only for an actual form submission.
   * @default 'button'
   */
  type?: 'button' | 'submit' | 'reset'
}

/** Action: pass `onClick` and no `href`. Renders a native button. */
export type LinkButtonActionProps = LinkButtonActionBaseProps & (
  { disabled?: false; loading?: boolean } | { disabled: true; loading?: false }
)

/** Pass `href` for navigation or `onClick` for an action; the element follows from that. */
// Keep the documented shared interface explicit for the project's React docgen parser.
export type LinkButtonProps = LinkButtonCommonProps & (LinkButtonLinkProps | LinkButtonActionProps)

/**
 * A low-emphasis, visibly labeled link or action inside contextual content.
 * Pass `href` to navigate (renders an anchor) or `onClick` for an operation in
 * the current page (renders a button). The label is `children`.
 *
 * Use Button for the main action of a form or dialog, and IconButton for an
 * icon-only action. Navigation uses the AdsProvider `linkComponent` when set,
 * so client-side routing works.
 * @example
 * ```tsx
 * import { LinkButton } from '@joseebasanta/agentic-design-system'
 *
 * <LinkButton href="/forgot-password" appearance="neutral" underline="interaction">
 *   Forgot password?
 * </LinkButton>
 * <LinkButton onClick={resend} loading={sending} loadingMessage="Resending your sign-in link.">
 *   Resend link
 * </LinkButton>
 * ```
 */
export function LinkButton(props: LinkButtonProps) {
  const LinkComponent = useLinkComponent()
  const {
    children,
    appearance: requestedAppearance = linkButtonDefaults.appearance,
    size = linkButtonDefaults.size,
    underline = linkButtonDefaults.underline,
    leadingIcon,
    trailingIcon,
    disabled = linkButtonDefaults.disabled,
    className,
    href,
    loading: requestedLoading = linkButtonDefaults.loading,
    loadingMessage = linkButtonDefaults.loadingMessage,
    ...nativeProps
  } = props
  devWarn('LinkButton', getLinkButtonIssues(props))

  const isLink = href !== undefined
  const appearance = isLink && requestedAppearance === 'error' ? 'primary' : requestedAppearance
  const loading = !isLink && !disabled && requestedLoading

  const classes = cx(
    'ads-link-button',
    size === 'small' ? 'ads-type-label-xs' : 'ads-type-label-sm',
    `ads-link-button--${appearance}`,
    `ads-link-button--${size}`,
    `ads-link-button--underline-${underline}`,
    className,
  )

  const content = <>
    <span className="ads-link-button__content">
      {leadingIcon != null && <span className="ads-link-button__icon" aria-hidden="true">{leadingIcon}</span>}
      <span className="ads-link-button__label">{children}</span>
      {trailingIcon != null && <span className="ads-link-button__icon" aria-hidden="true">{trailingIcon}</span>}
    </span>
    {loading && <span className="ads-link-button__spinner" aria-hidden="true" />}
  </>

  if (!isLink) {
    const { onClick, onClickCapture, onKeyDownCapture, onKeyUpCapture, type = linkButtonDefaults.type, ...attributes } =
      nativeProps as Omit<LinkButtonActionBaseProps, keyof LinkButtonCommonProps | 'href' | 'loading' | 'loadingMessage'>
    const blocked = disabled || loading
    return <>
      <button {...attributes} type={type} className={classes} disabled={disabled}
        aria-disabled={loading || undefined} aria-busy={loading || undefined}
        data-loading={loading ? '' : undefined}
        onClickCapture={(event) => {
          if (blocked) { event.preventDefault(); event.stopPropagation(); return }
          onClickCapture?.(event)
        }}
        onClick={(event) => { if (!event.defaultPrevented) onClick?.(event) }}
        onKeyDownCapture={(event) => {
          if (blocked && (event.key === 'Enter' || event.key === ' ')) {
            event.preventDefault(); event.stopPropagation(); return
          }
          onKeyDownCapture?.(event)
        }}
        onKeyUpCapture={(event) => {
          if (blocked && (event.key === 'Enter' || event.key === ' ')) {
            event.preventDefault(); event.stopPropagation(); return
          }
          onKeyUpCapture?.(event)
        }}>
        {content}
      </button>
      <span className="ads-link-button__status" role="status" aria-live="polite" aria-atomic="true">
        {loading ? loadingMessage : ''}
      </span>
    </>
  }

  const { onClickCapture, onAuxClickCapture, onKeyDownCapture, target, rel, tabIndex, ...attributes } =
    nativeProps as Omit<LinkButtonLinkProps, keyof LinkButtonCommonProps | 'href'>
  const relationship = target === '_blank' ? `${rel ?? ''} noopener noreferrer`.trim() : rel
  const guards = {
    onClickCapture: (event: MouseEvent<HTMLAnchorElement>) => {
      if (disabled) { event.preventDefault(); event.stopPropagation(); return }
      onClickCapture?.(event)
    },
    onAuxClickCapture: (event: MouseEvent<HTMLAnchorElement>) => {
      if (disabled) { event.preventDefault(); event.stopPropagation(); return }
      onAuxClickCapture?.(event)
    },
    onKeyDownCapture: (event: KeyboardEvent<HTMLAnchorElement>) => {
      if (disabled && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault(); event.stopPropagation(); return
      }
      onKeyDownCapture?.(event)
    },
  }
  if (disabled) {
    return <a {...attributes} {...guards} className={classes} rel={relationship}
      role="link" aria-disabled tabIndex={-1}>
      {content}
    </a>
  }
  return <LinkComponent {...attributes} {...guards} href={href} target={target} rel={relationship}
    tabIndex={tabIndex} className={classes}>
    {content}
  </LinkComponent>
}
