import { useId } from 'react'
import type { ComponentPropsWithRef } from 'react'
import { Icon } from '../../icons'
import { cx, devWarn } from '../../internal/devWarn'
import { passwordStrengthDefaults } from './PasswordStrength.defaults'
import { getPasswordStrengthIssues, strengthOf } from './PasswordStrength.contract'
import './PasswordStrength.css'

export type PasswordStrengthLevel = 'weak' | 'moderate' | 'strong'

export interface PasswordRequirement {
  /** What the password needs: "At least 8 characters". */
  label: string
  /** Whether the password has it: `(value) => value.length >= 8`. */
  test: (value: string) => boolean
}

export interface PasswordStrengthProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'title'> {
  /** The password so far. It stays in the browser: the component does not show, store or send it. */
  value: string
  /** What your server asks for, and nothing else. Two to five rules. */
  requirements: PasswordRequirement[]
  /**
   * Strength from your own check, such as zxcvbn. Without it, the number of rules that are met
   * decides: all is `strong`, more than half is `moderate`, the rest is `weak`.
   */
  strength?: PasswordStrengthLevel
  /**
   * Text above the rules.
   * @default 'Must contain:'
   */
  title?: string
  /**
   * What screen readers say when the strength changes. Set it to translate.
   * @default (strength) => `Password strength: ${strength}`
   */
  strengthLabel?: (strength: PasswordStrengthLevel) => string
  /**
   * What screen readers say after a rule that is met.
   * @default 'met'
   */
  metLabel?: string
  /**
   * What screen readers say after a rule that is not met yet.
   * @default 'not met'
   */
  unmetLabel?: string
}

const bars = { weak: 1, moderate: 2, strong: 3 } as const

/**
 * Three bars and a list of rules under a field for a **new** password. They change while people type.
 * Give it an `id` and point the `aria-describedby` of the field to it.
 *
 * Do not use it to sign in. It only helps people: your server must check the password again.
 * @example
 * ```tsx
 * import { PasswordStrength, TextInput } from '@joseebasanta/agentic-design-system'
 *
 * const requirements = [
 *   { label: 'At least 8 characters', test: (value: string) => value.length >= 8 },
 *   { label: 'At least 1 number', test: (value: string) => /\d/.test(value) },
 * ]
 *
 * <TextInput label="New password" type="password" autoComplete="new-password" aria-describedby="rules"
 *   value={password} onChange={(event) => setPassword(event.target.value)} />
 * <PasswordStrength id="rules" value={password} requirements={requirements} />
 * ```
 */
export function PasswordStrength(props: PasswordStrengthProps) {
  const {
    value, requirements, strength: givenStrength,
    title = passwordStrengthDefaults.title,
    strengthLabel = passwordStrengthDefaults.strengthLabel,
    metLabel = passwordStrengthDefaults.metLabel,
    unmetLabel = passwordStrengthDefaults.unmetLabel,
    className, ...attributes
  } = props
  devWarn('PasswordStrength', getPasswordStrengthIssues(props))
  const titleId = useId()
  const password = value ?? ''
  const rules = (requirements ?? []).map(({ label, test }) => ({ label, met: password !== '' && test(password) }))
  const strength = password === '' ? undefined : strengthOf(rules, givenStrength)

  return (
    <div {...attributes} className={cx('ads-password-strength', className)}>
      <div className="ads-password-strength__bars" aria-hidden="true">
        {(['weak', 'moderate', 'strong'] as const).map((level) => (
          <span key={level} className={cx('ads-password-strength__bar',
            strength && bars[level] <= bars[strength] && `ads-password-strength__bar--${level}`)} />
        ))}
      </div>
      <p id={titleId} className="ads-type-paragraph-xs ads-password-strength__title">{title}</p>
      <ul aria-labelledby={titleId} className="ads-password-strength__rules">
        {rules.map(({ label, met }) => (
          <li key={label} className={cx('ads-type-paragraph-xs ads-password-strength__rule', met && 'ads-password-strength__rule--met')}>
            {/* Before people type, nothing is wrong yet, so there is no cross. */}
            <Icon name={met || !strength ? 'select-box-circle-fill' : 'close-circle-fill'} size={16} className="ads-password-strength__icon" />
            <span>{label}{strength && <span className="ads-password-strength__sr-only">, {met ? metLabel : unmetLabel}</span>}</span>
          </li>
        ))}
      </ul>
      {/* The text only changes with the strength, so screen readers do not talk on every key. */}
      <span role="status" className="ads-password-strength__sr-only">{strength && strengthLabel(strength)}</span>
    </div>
  )
}
