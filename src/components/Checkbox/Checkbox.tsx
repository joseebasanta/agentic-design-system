import { useId } from 'react'
import type { ComponentPropsWithRef, CSSProperties, Ref } from 'react'
import { cx, devWarn } from '../../internal/devWarn'
import { checkboxDefaults } from './Checkbox.defaults'
import { getCheckboxIssues } from './Checkbox.contract'
import './Checkbox.css'

type ManagedAttributes = 'type' | 'children' | 'className' | 'style' | 'dangerouslySetInnerHTML' | 'size'

export interface CheckboxProps extends Omit<ComponentPropsWithRef<'input'>, ManagedAttributes> {
  /** Required visible label and accessible name, such as "Remember me". Clicking it toggles the box. */
  label: string
  /** Optional muted text after the label, such as "(Optional)". */
  sublabel?: string
  /** Optional supporting text under the label; linked with aria-describedby. The label becomes medium weight. */
  description?: string
  /**
   * Mixed state for a parent of partly selected items. Visual and announced as
   * "mixed"; a click still toggles `checked`, so update both in onChange.
   * @default false
   */
  indeterminate?: boolean
  /**
   * Native disabled. The value is not submitted. Explain why nearby.
   * @default false
   */
  disabled?: boolean
  /** Class for the root label element. Native attributes and `ref` go to the input. */
  className?: string
  /** Style for the root label element. */
  style?: CSSProperties
}

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value)
  else if (ref) (ref as { current: T | null }).current = value
}

/**
 * A native checkbox with a visible label for an independent yes/no choice, or one
 * of several independent options. Use it controlled (`checked` + `onChange`) or
 * uncontrolled (`defaultChecked`). Native attributes and `ref` go to the
 * `<input type="checkbox">`; `className` and `style` go to the root `<label>`.
 * @example
 * ```tsx
 * import { Checkbox } from '@joseebasanta/agentic-design-system'
 *
 * <Checkbox label="Remember me" name="remember" defaultChecked />
 * <Checkbox label="Email me about product updates" checked={subscribed}
 *   onChange={(event) => setSubscribed(event.target.checked)} />
 * ```
 */
export function Checkbox(props: CheckboxProps) {
  const {
    label,
    sublabel,
    description,
    indeterminate = checkboxDefaults.indeterminate,
    disabled = checkboxDefaults.disabled,
    className,
    style,
    ref,
    id: requestedId,
    'aria-describedby': describedBy,
    ...inputProps
  } = props
  devWarn('Checkbox', getCheckboxIssues(props))

  const generatedId = useId()
  const id = requestedId ?? `ads-checkbox-${generatedId}`
  const descriptionId = description ? `${id}-description` : undefined
  const describedByIds = [describedBy, descriptionId].filter(Boolean).join(' ') || undefined

  return (
    <label className={cx(
      'ads-checkbox',
      description && 'ads-checkbox--described',
      disabled && 'ads-checkbox--disabled',
      className,
    )} style={style} htmlFor={id}>
      <span className="ads-checkbox__control">
        <input
          {...inputProps}
          // indeterminate is a DOM property only. A new callback each render keeps it in sync.
          ref={(element) => {
            assignRef(ref, element)
            if (element) element.indeterminate = indeterminate
          }}
          id={id}
          type="checkbox"
          disabled={disabled}
          aria-describedby={describedByIds}
          data-indeterminate={indeterminate || undefined}
          className="ads-checkbox__input"
        />
        <span className="ads-checkbox__box" aria-hidden="true" />
      </span>
      <span className="ads-checkbox__text">
        <span className="ads-checkbox__title">
          <span className={description ? 'ads-type-label-sm' : 'ads-type-paragraph-sm'}>{label}</span>
          {sublabel && <span className="ads-type-paragraph-xs ads-checkbox__sublabel">{sublabel}</span>}
        </span>
        {description && <span id={descriptionId} className="ads-type-paragraph-xs ads-checkbox__description">{description}</span>}
      </span>
    </label>
  )
}
