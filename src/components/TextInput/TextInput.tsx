import { useId } from 'react'
import type { ComponentPropsWithRef, CSSProperties, ReactNode } from 'react'
import { Icon } from '../../icons'
import { cx, devWarn } from '../../internal/devWarn'
import { InputSlot } from '../../internal/InputSlot'
import { textInputDefaults } from './TextInput.defaults'
import { getTextInputIssues } from './TextInput.contract'
import './TextInput.css'

/** Control height: medium 40, small 36, x-small 32 px. All use 14/20 px text and 20 px icons. */
export type TextInputSize = 'medium' | 'small' | 'x-small'

type ManagedAttributes = 'size' | 'children' | 'className' | 'style' | 'aria-invalid' | 'aria-errormessage'
  | 'type' | 'dangerouslySetInnerHTML'

export interface TextInputProps extends Omit<ComponentPropsWithRef<'input'>, ManagedAttributes> {
  /** Required visible label and accessible name, such as "Email". Placeholders never replace it. */
  label: string
  /** Optional muted text after the label, such as "(Optional)". Do not combine "(Optional)" with required. */
  sublabel?: string
  /**
   * Helper text under the field, such as "We'll send a sign-in link." Linked with
   * aria-describedby. Hidden while `error` is set.
   */
  hint?: string
  /**
   * Validation message. Setting it marks the field invalid (aria-invalid), shows the
   * error style and replaces the hint. Say how to fix the value; omit it when valid.
   */
  error?: string
  /**
   * Control height: medium 40, small 36, x-small 32 px.
   * @default 'medium'
   */
  size?: TextInputSize
  /**
   * Native input type. Use email, tel, url, search or password so keyboards and
   * autofill work; pair with `autoComplete`.
   * @default 'text'
   */
  type?: 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'number'
  /**
   * Native required validation. Shows a "*" after the label that is hidden from
   * assistive technology, which announces "required" on its own.
   * @default false
   */
  required?: boolean
  /**
   * Native disabled. The value is not submitted. Prefer readOnly for a value the
   * person may copy but not change.
   * @default false
   */
  disabled?: boolean
  /** Optional decorative 20 px icon inside the field, before the value: `<Icon size={20} />`. */
  leadingIcon?: ReactNode
  /** Optional decorative 20 px icon inside the field, after the value. Not interactive. */
  trailingIcon?: ReactNode
  /** A `CompactSelect` at the start that belongs to the value, such as the country code of a phone number. */
  leadingSelect?: ReactNode
  /** A `CompactSelect` or `InlineSelect` at the end, such as a currency or the role of a person you invite. */
  trailingSelect?: ReactNode
  /** Class for the root wrapper (label, field and hint). Native attributes and `ref` go to the input. */
  className?: string
  /** Style for the root wrapper. */
  style?: CSSProperties
}

/**
 * A labeled single-line text field with optional hint and validation error.
 * The label, hint and error are wired to the native input (label/for,
 * aria-describedby, aria-invalid), so assistive technology reads them together.
 *
 * Native input attributes, events and `ref` go to the `<input>`; `className` and
 * `style` go to the root wrapper. Use it controlled (`value` + `onChange`) or
 * uncontrolled (`defaultValue`).
 * @example
 * ```tsx
 * import { TextInput, Icon } from '@joseebasanta/agentic-design-system'
 *
 * <TextInput label="Email" type="email" autoComplete="email" required
 *   placeholder="name@company.com" leadingIcon={<Icon name="mail-line" size={20} />}
 *   error={emailError} />
 * ```
 */
export function TextInput(props: TextInputProps) {
  const {
    label,
    sublabel,
    hint,
    error,
    size = textInputDefaults.size,
    type = textInputDefaults.type,
    required = textInputDefaults.required,
    disabled = textInputDefaults.disabled,
    leadingIcon,
    trailingIcon,
    leadingSelect,
    trailingSelect,
    className,
    style,
    id: requestedId,
    'aria-describedby': describedBy,
    ...inputProps
  } = props
  devWarn('TextInput', getTextInputIssues(props))

  const generatedId = useId()
  const id = requestedId ?? `ads-text-input-${generatedId}`
  const invalid = typeof error === 'string' && error.trim() !== ''
  const message = invalid ? error : hint
  const messageId = message ? `${id}-message` : undefined
  const describedByIds = [describedBy, messageId].filter(Boolean).join(' ') || undefined

  return (
    <div className={cx(
      'ads-text-input',
      `ads-text-input--${size}`,
      invalid && 'ads-text-input--invalid',
      disabled && 'ads-text-input--disabled',
      className,
    )} style={style}>
      <label className="ads-text-input__label" htmlFor={id}>
        <span className="ads-type-label-sm ads-text-input__label-text">{label}</span>
        {required && <span className="ads-type-label-sm ads-text-input__required" aria-hidden="true">*</span>}
        {sublabel && <span className="ads-type-paragraph-sm ads-text-input__sublabel">{sublabel}</span>}
      </label>
      <div className="ads-text-input__field">
        {leadingSelect != null && leadingSelect !== false && (
          <InputSlot value={{ size, disabled, side: 'start' }}>
            <span className="ads-text-input__select ads-text-input__select--start">{leadingSelect}</span>
          </InputSlot>
        )}
        {leadingIcon != null && <span className="ads-text-input__icon" aria-hidden="true">{leadingIcon}</span>}
        <input
          {...inputProps}
          id={id}
          type={type}
          required={required}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          aria-describedby={describedByIds}
          className="ads-type-paragraph-sm ads-text-input__input"
        />
        {trailingIcon != null && <span className="ads-text-input__icon" aria-hidden="true">{trailingIcon}</span>}
        {trailingSelect != null && trailingSelect !== false && (
          <InputSlot value={{ size, disabled, side: 'end' }}>
            <span className="ads-text-input__select ads-text-input__select--end">{trailingSelect}</span>
          </InputSlot>
        )}
      </div>
      {message && (
        <p id={messageId} className="ads-type-paragraph-xs ads-text-input__message">
          <Icon name={invalid ? 'error-warning-fill' : 'information-fill'} size={16} className="ads-text-input__message-icon" />
          <span>{message}</span>
        </p>
      )}
    </div>
  )
}
