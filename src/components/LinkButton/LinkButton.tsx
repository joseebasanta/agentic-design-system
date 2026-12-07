import type { ComponentPropsWithRef, MouseEvent, ReactNode } from 'react'
import { linkButtonDefaults } from './LinkButton.defaults'
import './LinkButton.css'

export type LinkButtonAppearance = 'gray' | 'black' | 'primary' | 'error' | 'inverse'
export type LinkButtonSize = 'medium' | 'small'

interface LinkButtonCommonProps {
  /** Native destination navigation or an operation in the current context. @default 'navigation' */
  behavior?: 'navigation' | 'action'
  /** Required real destination for navigation. Forbidden for action behavior. */
  href?: string
  /** Required action handler. A returned Promise does not enable loading automatically. */
  onAction?: (event: MouseEvent<HTMLButtonElement>) => void
  /**
   * Controlled action progress. Blocks repeated activation, retains focus and
   * accessible name, and overlays a spinner without changing content dimensions.
   * Mutually exclusive with disabled. The owning flow handles results and errors.
   * @default false
   */
  loading?: boolean
  /** Polite action progress announcement. Translate and make it specific. @default 'Action in progress.' */
  loadingMessage?: string
  /** Native action button type. Opt into submit for form submission. @default 'button' */
  type?: 'button' | 'submit' | 'reset'
  /** Required nonempty visible destination or action name. Icons remain decorative. */
  label: string
  /**
   * Primary makes contextual interactions discoverable; gray is auxiliary; black
   * is neutral with stronger contrast. Error is reserved for destructive actions.
   * Inverse requires an approved dark surface. Request failure never changes meaning.
   * @default 'primary'
   */
  appearance?: LinkButtonAppearance
  /**
   * Medium uses Inter Medium 14/20 px and 20 px icons; small uses 12/16 px and
   * 16 px icons. Standalone targets have a 24 px minimum height. Labels may wrap.
   * @default 'medium'
   */
  size?: LinkButtonSize
  /**
   * Always keeps the label underlined. Interaction adds it on hover and focus.
   * Use always inside sentences. Disabled controls remove the underline.
   * @default 'always'
   */
  underline?: 'always' | 'interaction'
  /** Optional decorative icon before the label. Match its size to the control. */
  leadingIcon?: ReactNode
  /** Optional decorative icon after the label. Match its size to the control. */
  trailingIcon?: ReactNode
  /**
   * Prevents activation and removes the control from the tab order. Navigation
   * also removes href so browser menus and modified clicks cannot navigate.
   * Explain the reason nearby. Use loading for an action already in progress.
   * @default false
   */
  disabled?: boolean
}

type ManagedAttributes = 'children' | 'dangerouslySetInnerHTML' | 'color' | 'role'
  | 'aria-label' | 'aria-labelledby' | 'aria-disabled' | 'aria-busy'

export interface LinkButtonNavigationProps extends LinkButtonCommonProps,
  Omit<ComponentPropsWithRef<'a'>, ManagedAttributes | 'href'> {
  /**
   * Navigation renders a native anchor and preserves browser link interactions.
   * Action renders a native button and requires onAction instead of href.
   * @default 'navigation'
   */
  behavior?: 'navigation'
  /** Required nonempty destination for navigation. Use a real route, resource, or fragment. */
  href: string
  /** Navigation supports neutral, primary, and inverse treatments. */
  appearance?: Exclude<LinkButtonAppearance, 'error'>
  type?: never
  onAction?: never
  loading?: never
  loadingMessage?: never
}

interface ActionProps extends LinkButtonCommonProps,
  Omit<ComponentPropsWithRef<'button'>, ManagedAttributes | 'onClick'> {
  /** Select action explicitly for an operation in the current context. */
  behavior: 'action'
  href?: never
  /** Required action handler. A returned Promise does not enable loading automatically. */
  onAction: (event: MouseEvent<HTMLButtonElement>) => void
  /**
   * Controlled action progress. Blocks repeated activation, retains focus and
   * accessible name, and overlays a spinner without changing content dimensions.
   * Mutually exclusive with disabled. The owning flow handles results and errors.
   * @default false
   */
  loading?: boolean
  /**
   * Polite progress announcement for a loading action. Translate and make it specific.
   * @default 'Action in progress.'
   */
  loadingMessage?: string
  /** Native action button type. Opt into submit for an actual form submission. @default 'button' */
  type?: 'button' | 'submit' | 'reset'
}

export type LinkButtonActionProps = ActionProps & (
  { disabled?: false; loading?: boolean } | { disabled: true; loading?: false }
)

/** Navigation and action are exclusive contracts. Both require a visible label. */
// Keep the documented shared interface explicit for the project's React docgen parser.
export type LinkButtonProps = LinkButtonCommonProps & (LinkButtonNavigationProps | LinkButtonActionProps)

/**
 * A low-emphasis, visibly labeled interaction integrated with contextual content.
 * Choose navigation with href for a destination, or action with onAction for an
 * operation. The native element determines keyboard and browser behavior.
 *
 * Use always-underlined labels within sentences. Use Button for a dominant action
 * or consequential final confirmation, and IconButton for an icon-only action.
 * Labels wrap, icons are decorative, and keyboard focus has a distinct outline.
 * @example
 * <LinkButton label="Read the guide" href="/guide" />
 * @example
 * <LinkButton behavior="action" label="Resend link" onAction={resend} loading={sending} />
 */
export function LinkButton(props: LinkButtonProps) {
  const {
    label,
    appearance = linkButtonDefaults.appearance,
    size = linkButtonDefaults.size,
    underline = linkButtonDefaults.underline,
    leadingIcon,
    trailingIcon,
    disabled = linkButtonDefaults.disabled,
    className,
    behavior = linkButtonDefaults.behavior,
    href,
    onAction,
    loading = linkButtonDefaults.loading,
    loadingMessage = linkButtonDefaults.loadingMessage,
    ...nativeProps
  } = props

  if (!label.trim()) throw new Error('LinkButton requires a nonempty visible label.')
  if (behavior === 'navigation' && (!href?.trim() || href.trim() === '#')) {
    throw new Error('LinkButton navigation requires a real destination.')
  }
  if (behavior === 'navigation' && (appearance === 'error' || loading || onAction)) {
    throw new Error('LinkButton navigation cannot use error appearance, loading, or onAction.')
  }
  if (behavior === 'action' && (typeof onAction !== 'function' || href !== undefined)) {
    throw new Error('LinkButton action requires onAction and cannot have href.')
  }
  if (disabled && loading) throw new Error('LinkButton disabled and loading are mutually exclusive.')

  const classes = [
    'ads-link-button',
    size === 'small' ? 'ads-type-label-xs' : 'ads-type-label-sm',
    `ads-link-button--${appearance}`,
    `ads-link-button--${size}`,
    `ads-link-button--underline-${underline}`,
    className,
  ].filter(Boolean).join(' ')

  const content = <>
    <span className="ads-link-button__content">
      {leadingIcon != null && <span className="ads-link-button__icon" aria-hidden="true">{leadingIcon}</span>}
      <span className="ads-link-button__label">{label}</span>
      {trailingIcon != null && <span className="ads-link-button__icon" aria-hidden="true">{trailingIcon}</span>}
    </span>
    {loading && <span className="ads-link-button__spinner" aria-hidden="true" />}
  </>

  if (props.behavior === 'action') {
    const buttonProps = nativeProps as Omit<ComponentPropsWithRef<'button'>, ManagedAttributes | 'onClick'>
    const { onClickCapture, onKeyDownCapture, onKeyUpCapture, type = linkButtonDefaults.type, ...attributes } = buttonProps
    const blocked = disabled || loading
    return <>
      <button {...attributes} type={type} className={classes} disabled={disabled}
        aria-disabled={loading || undefined} aria-busy={loading || undefined}
        data-loading={loading ? '' : undefined}
        onClickCapture={(event) => {
          if (blocked) { event.preventDefault(); event.stopPropagation(); return }
          onClickCapture?.(event)
        }}
        onClick={(event) => { if (!event.defaultPrevented) props.onAction(event) }}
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

  const anchorProps = nativeProps as Omit<ComponentPropsWithRef<'a'>, ManagedAttributes | 'href'>
  const { onClickCapture, onAuxClickCapture, onKeyDownCapture, target, rel, tabIndex, ...attributes } = anchorProps
  const relationship = target === '_blank' ? `${rel ?? ''} noopener noreferrer`.trim() : rel
  return <a {...attributes} className={classes}
    href={disabled ? undefined : href} target={disabled ? undefined : target} rel={relationship}
    role={disabled ? 'link' : undefined} aria-disabled={disabled || undefined}
    tabIndex={disabled ? -1 : tabIndex}
    onClickCapture={(event) => {
      if (disabled) { event.preventDefault(); event.stopPropagation(); return }
      onClickCapture?.(event)
    }}
    onAuxClickCapture={(event) => {
      if (disabled) { event.preventDefault(); event.stopPropagation(); return }
      onAuxClickCapture?.(event)
    }}
    onKeyDownCapture={(event) => {
      if (disabled && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault(); event.stopPropagation(); return
      }
      onKeyDownCapture?.(event)
    }}>
    {content}
  </a>
}
