import type { ComponentPropsWithRef, ReactNode } from 'react'
import { buttonDefaults } from './Button.defaults'
import './Button.css'

/** Action meaning: productive, supporting, or destructive. */
export type ButtonAppearance = 'primary' | 'neutral' | 'error'
/** Emphasis, independently configurable from action meaning. */
export type ButtonVisualStyle = 'filled' | 'stroke' | 'lighter' | 'ghost'
/** Minimum labeled-button height; icon buttons stay square at this size. */
export type ButtonSize = 'medium' | 'small' | 'x-small' | '2x-small'

interface ButtonBaseProps extends ComponentPropsWithRef<'button'> {
  /**
   * Use primary for productive actions, neutral for supporting actions, and error
   * for destructive actions. Request failures do not change the action's meaning.
   *
   * Known issue: error + filled (≈3.65:1) and error/primary + lighter are below
   * 4.5:1 text contrast in the source colors. See DECISIONS.md before shipping.
   * @default 'primary'
   */
  appearance?: ButtonAppearance
  /**
   * Filled is dominant, stroke is supporting, lighter is tonal supporting, and
   * ghost is a low-emphasis utility. Use one dominant action per action group.
   * @default 'filled'
   */
  visualStyle?: ButtonVisualStyle
  /**
   * Minimum height: medium 40, small 36, x-small 32, or 2x-small 28 px.
   * Labeled buttons grow to show wrapped text; icon buttons remain square.
   * @default 'medium'
   */
  size?: ButtonSize
  /**
   * Controlled pending state. Shows a spinner, preserves the label's accessible
   * name and layout, and blocks activation while retaining keyboard focus.
   * Set before awaiting work; an async onClick does not enable it automatically.
   * Guard the owning form's onSubmit too. The owner handles results and errors.
   * @default false
   */
  loading?: boolean
  /**
   * Progress announcement while loading, such as "Saving changes." Translate it
   * for the user's language. Announce completion or failure in the owning flow.
   * @default 'Action in progress.'
   */
  loadingMessage?: string
  /**
   * Makes the action unavailable using native disabled behavior, including
   * removal from the tab order. Prefer loading for an action already running.
   * If both are supplied, native disabled behavior takes precedence for focus.
   * @default false
   */
  disabled?: boolean
  /**
   * Native button type. Set submit explicitly for form submission; the safe
   * default prevents supporting actions from accidentally submitting a form.
   * @default 'button'
   */
  type?: 'button' | 'submit' | 'reset'
}

export interface ButtonProps extends ButtonBaseProps {
  /** Visible action label. Use concise sentence-case text; do not nest controls. */
  children: ReactNode
  /** Optional decorative 20 px icon before the label; hidden from assistive technology. */
  leadingIcon?: ReactNode
  /** Optional decorative 20 px icon after the label; hidden from assistive technology. */
  trailingIcon?: ReactNode
}

export interface IconButtonProps extends ButtonBaseProps {
  /** @ignore IconButton uses its named icon instead of children. */
  children?: never
  /** Required nonempty accessible action name, such as "Copy link"; never the glyph name alone. */
  'aria-label': string
  /** Required decorative 20 px icon. Use a visible Button label for high-impact confirmation. */
  icon: ReactNode
}

function ButtonBase({
  appearance = buttonDefaults.appearance,
  visualStyle = buttonDefaults.visualStyle,
  size = buttonDefaults.size,
  loading = buttonDefaults.loading,
  loadingMessage = buttonDefaults.loadingMessage,
  disabled = buttonDefaults.disabled,
  iconOnly = false,
  className,
  type = buttonDefaults.type,
  children,
  'aria-disabled': ariaDisabled,
  'aria-busy': ariaBusy,
  onClickCapture,
  onKeyDownCapture,
  onKeyUpCapture,
  ...props
}: ButtonBaseProps & { iconOnly?: boolean }) {
  const blocked = disabled || loading || ariaDisabled === true || ariaDisabled === 'true'
  const classes = [
    'ads-button',
    'ads-type-label-sm',
    `ads-button--appearance-${appearance}`,
    `ads-button--visual-${visualStyle}`,
    `ads-button--size-${size}`,
    iconOnly && 'ads-button--icon-only',
    className,
  ]

  return <>
    <button {...props} type={type} disabled={disabled}
      aria-disabled={loading || ariaDisabled || undefined}
      aria-busy={loading || ariaBusy || undefined}
      data-loading={loading ? '' : undefined}
      className={classes.filter(Boolean).join(' ')}
      onClickCapture={(event) => {
        if (blocked) { event.preventDefault(); event.stopPropagation(); return }
        onClickCapture?.(event)
      }}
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
      <span className="ads-button__content">{children}</span>
      {loading && <span className="ads-button__spinner" aria-hidden="true" />}
    </button>
    <span role="status" aria-live="polite" aria-atomic="true" className="ads-button__status">
      {loading ? loadingMessage : ''}
    </span>
  </>
}

function ButtonIcon({ children }: { children: ReactNode }) {
  return <span className="ads-button__icon" aria-hidden="true">{children}</span>
}

/**
 * A native button for a labeled action. Use a link for navigation. Appearance
 * conveys action meaning; visualStyle controls emphasis. Labels wrap rather
 * than truncate, and size sets their minimum height. Icons are optional.
 *
 * Loading is controlled and focus-preserving. The owning flow must guard form
 * submissions and handle completion, errors, and destructive confirmation.
 * @example
 * <Button type="submit" loading={saving} loadingMessage="Saving changes.">
 *   Save changes
 * </Button>
 */
export function Button({ children, leadingIcon, trailingIcon, ...props }: ButtonProps) {
  return (
    <ButtonBase {...props}>
      {leadingIcon != null && leadingIcon !== false && <ButtonIcon>{leadingIcon}</ButtonIcon>}
      <span className="ads-button__label">{children}</span>
      {trailingIcon != null && trailingIcon !== false && <ButtonIcon>{trailingIcon}</ButtonIcon>}
    </ButtonBase>
  )
}

/**
 * A square native button for a familiar compact action with a required accessible
 * name. Its icon is decorative. It shares Button's meaning, emphasis, sizes, and
 * controlled loading behavior. Use a labeled Button to confirm high-impact
 * destruction; a destructive icon entry point may open that confirmation.
 * @example
 * <IconButton icon={<CopyIcon />} aria-label="Copy link" appearance="neutral" visualStyle="ghost" />
 */
export function IconButton({ icon, ...props }: IconButtonProps) {
  return <ButtonBase {...props} iconOnly><ButtonIcon>{icon}</ButtonIcon></ButtonBase>
}
