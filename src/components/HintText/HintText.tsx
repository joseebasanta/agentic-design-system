import type { ComponentPropsWithRef, ReactNode } from 'react'
import { Icon } from '../../icons'
import { cx, devWarn } from '../../internal/devWarn'
import { hintTextDefaults, hintTextIcons } from './HintText.defaults'
import { getHintTextIssues } from './HintText.contract'
import './HintText.css'

/** `error` says what is wrong with the value. */
export type HintTextAppearance = 'neutral' | 'error'

export interface HintTextProps extends Omit<ComponentPropsWithRef<'p'>, 'children'> {
  /** One short sentence: "You can change it later." An error says how to fix the value. */
  children: ReactNode
  /** Point the `aria-describedby` of the field to it, so screen readers say the hint with the field. */
  id?: string
  /**
   * `error` when the value is wrong. Set `aria-invalid` on the field too.
   * @default 'neutral'
   */
  appearance?: HintTextAppearance
  /**
   * The field is disabled. Only the icon turns lighter, because the hint often says why.
   * @default false
   */
  disabled?: boolean
  /**
   * Another decorative icon, or `null` for none. The hint sets its size.
   * @default an information icon, or a warning icon for an error
   */
  leadingIcon?: ReactNode
}

/**
 * One short sentence under a field or a group: help before people answer, or what to fix after.
 * TextInput and TextArea have their own `hint` and `error`. Use Alert for a message about the whole form.
 * @example
 * ```tsx
 * import { HintText } from '@joseebasanta/agentic-design-system'
 *
 * <textarea id="reason" aria-describedby="reason-hint" />
 * <HintText id="reason-hint">Only your manager can read this.</HintText>
 *
 * <textarea id="reason" aria-invalid aria-describedby="reason-error" />
 * <HintText id="reason-error" appearance="error">Write at least one sentence.</HintText>
 * ```
 */
export function HintText(props: HintTextProps) {
  const {
    children, appearance = hintTextDefaults.appearance, disabled = hintTextDefaults.disabled, leadingIcon, className, ...attributes
  } = props
  devWarn('HintText', getHintTextIssues(props))
  const tone = appearance === 'error' ? 'error' : 'neutral'
  const icon = leadingIcon === undefined ? <Icon name={hintTextIcons[tone]} size={16} /> : leadingIcon
  return (
    <p {...attributes} className={cx('ads-type-paragraph-xs', 'ads-hint-text', `ads-hint-text--${tone}`, disabled && 'ads-hint-text--disabled', className)}>
      {icon != null && icon !== false && <span className="ads-hint-text__icon" aria-hidden="true">{icon}</span>}
      <span className="ads-hint-text__text">{children}</span>
    </p>
  )
}
