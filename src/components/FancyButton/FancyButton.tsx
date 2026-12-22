import type { ComponentPropsWithRef, ReactNode } from 'react'
import { cx, devWarn } from '../../internal/devWarn'
import { ButtonBase, ButtonIcon } from '../Button/Button'
import { fancyButtonDefaults } from './FancyButton.defaults'
import { fancyButtonAppearances, fancyButtonSizes, getFancyButtonIssues } from './FancyButton.contract'
import './FancyButton.tokens.css'
import './FancyButton.css'

/** Action meaning, plus `basic` for the quiet supporting action. */
export type FancyButtonAppearance = 'primary' | 'neutral' | 'error' | 'basic'
/** Minimum height: medium 40, small 36, x-small 32 px. */
export type FancyButtonSize = 'medium' | 'small' | 'x-small'

export interface FancyButtonProps extends Omit<ComponentPropsWithRef<'button'>, 'children'> {
  /**
   * Visible action label, such as "Continue" or "Verify". Name what happens, in
   * sentence case. Long labels wrap; they never truncate. For an icon-only
   * action use IconButton.
   */
  children: ReactNode
  /**
   * Runs on click, Enter or Space, and is blocked while `loading` or `disabled`.
   * A `submit` button can leave it out and use the form's onSubmit. To navigate,
   * use LinkButton with href.
   */
  onClick?: ComponentPropsWithRef<'button'>['onClick']
  /**
   * What the action means. `primary` advances or completes a task. `neutral` is
   * a dominant action without brand color. `error` removes data or access; it
   * never means that a request failed. `basic` is a white supporting action,
   * such as Cancel or Back, beside one of the others.
   * @default 'primary'
   */
  appearance?: FancyButtonAppearance
  /**
   * Minimum height: medium 40, small 36 or x-small 32 px. The button grows when
   * its label wraps. Text stays 14 px and icons 20 px at every size.
   * @default 'medium'
   */
  size?: FancyButtonSize
  /**
   * Fill the width of the container, for example the submit action of a sign-in
   * or verification form.
   * @default false
   */
  fullWidth?: boolean
  /** Optional decorative 20 px icon before the label: `<Icon size={20} />`. Hidden from assistive technology. */
  leadingIcon?: ReactNode
  /** Optional decorative 20 px icon after the label: `<Icon size={20} />`. Hidden from assistive technology. */
  trailingIcon?: ReactNode
  /**
   * Controlled pending state. Shows a spinner, keeps the button's focus, size and
   * accessible name, and blocks click, Enter and Space. Set it before awaiting
   * work and guard the form's onSubmit too; the button does not do either.
   * @default false
   */
  loading?: boolean
  /**
   * Progress announced to screen readers while loading, such as "Verifying your
   * code." Announce success or failure in the flow that owns the request.
   * @default 'Action in progress.'
   */
  loadingMessage?: string
  /**
   * Makes the action unavailable and removes it from the tab order. Explain why
   * nearby. For a request that is already running use `loading`.
   * @default false
   */
  disabled?: boolean
  /**
   * Native button type. Set `submit` for the action that submits a form; the
   * default never submits by accident.
   * @default 'button'
   */
  type?: 'button' | 'submit' | 'reset'
}

// Button's own classes supply label, icon and state colors; FancyButton.css adds the raised surface.
const buttonStyles = {
  primary: { appearance: 'primary', visualStyle: 'filled' },
  neutral: { appearance: 'neutral', visualStyle: 'filled' },
  error: { appearance: 'error', visualStyle: 'filled' },
  basic: { appearance: 'neutral', visualStyle: 'stroke' },
} as const

/** Untyped callers can pass anything: fall back to the default instead of rendering an unstyled button. */
function supported<T extends string>(value: string, allowed: readonly T[], fallback: T): T {
  return allowed.find((option) => option === value) ?? fallback
}

/**
 * A native button with a raised look: gradient, top highlight, ring and shadow.
 * It does the same jobs as Button, with the same loading, disabled and keyboard
 * behavior, and can be used anywhere Button can. Choosing between them is a
 * visual decision, not a difference in meaning.
 *
 * Primary, neutral and error are all dominant, so use one of them per action
 * group and do not put a filled Button in the same group. Use basic, or a quieter
 * Button, for the supporting action.
 *
 * Use LinkButton to navigate, ProviderAuthButton to sign in with a provider,
 * IconButton for an icon-only action, and Button for lighter, ghost or 2x-small.
 * @example
 * ```tsx
 * import { FancyButton } from '@joseebasanta/agentic-design-system'
 *
 * <FancyButton type="submit" fullWidth loading={verifying} loadingMessage="Verifying your code.">
 *   Verify
 * </FancyButton>
 * ```
 */
export function FancyButton(props: FancyButtonProps) {
  const {
    children,
    appearance = fancyButtonDefaults.appearance,
    size = fancyButtonDefaults.size,
    leadingIcon,
    trailingIcon,
    className,
    ...buttonProps
  } = props
  devWarn('FancyButton', getFancyButtonIssues(props))
  const look = supported(appearance, fancyButtonAppearances, fancyButtonDefaults.appearance)
  return (
    <ButtonBase {...buttonProps} {...buttonStyles[look]}
      size={supported(size, fancyButtonSizes, fancyButtonDefaults.size)}
      className={cx('ads-fancy-button', `ads-fancy-button--${look}`, className)}>
      {leadingIcon != null && leadingIcon !== false && <ButtonIcon>{leadingIcon}</ButtonIcon>}
      <span className="ads-button__label">{children}</span>
      {trailingIcon != null && trailingIcon !== false && <ButtonIcon>{trailingIcon}</ButtonIcon>}
    </ButtonBase>
  )
}
