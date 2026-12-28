import type { ComponentPropsWithRef, CSSProperties, ReactNode, Ref } from 'react'
import { cx, devWarn } from '../../internal/devWarn'
import { labelDefaults } from './Label.defaults'
import { getLabelIssues } from './Label.contract'
import './Label.css'

export interface LabelProps extends Omit<ComponentPropsWithRef<'label'>, 'children' | 'className' | 'style'> {
  /** What to fill in or choose: "Role". Two or three words, without a colon. */
  children: string
  /**
   * `id` of the field. A click on the label then moves to the field, and screen readers say it as
   * the name. For a group, leave it out: give the label an `id` and point `aria-labelledby` to it.
   */
  htmlFor?: string
  /** Muted text after the label: "(Optional)". It is part of the name. Do not combine "(Optional)" with `required`. */
  sublabel?: string
  /**
   * Shows a "*". It is only a picture: set `required` on the field too.
   * @default false
   */
  required?: boolean
  /** A `CompactButton` with an info icon right after the text. It must open something, such as an explanation. */
  info?: ReactNode
  /** A small `LinkButton` at the end of the line: "Forgot password?". */
  actions?: ReactNode
  /** Class for the whole line. Native attributes and `ref` go to the `<label>`. */
  className?: string
  /** Style for the whole line. */
  style?: CSSProperties
}

/**
 * The name of a field, above it. Use it for a field this system does not have yet, such as a
 * native `<select>` or `<textarea>`. TextInput and Checkbox have their own `label`.
 *
 * With `htmlFor` it is a `<label>`. Without it, it is text that names a group.
 * @example
 * ```tsx
 * import { HintText, Label } from '@joseebasanta/agentic-design-system'
 *
 * <Label htmlFor="role" required>Role</Label>
 * <select id="role" required aria-describedby="role-hint">…</select>
 * <HintText id="role-hint">You can change it later.</HintText>
 * ```
 */
export function Label(props: LabelProps) {
  const { children, sublabel, required = labelDefaults.required, info, actions, className, style, ref, htmlFor, ...attributes } = props
  devWarn('Label', getLabelIssues(props))
  const text = (
    <>
      <span className="ads-type-label-sm">{children}</span>
      {required && <span className="ads-type-label-sm ads-label__required" aria-hidden="true">*</span>}
      {/* The space keeps the words apart in the name: "Role (Optional)". */}
      {sublabel && <>{' '}<span className="ads-type-paragraph-sm ads-label__sublabel">{sublabel}</span></>}
    </>
  )
  return (
    <div className={cx('ads-label', className)} style={style}>
      {htmlFor
        ? <label {...attributes} ref={ref} htmlFor={htmlFor} className="ads-label__text">{text}</label>
        // A <label> without a field names nothing.
        : <span {...(attributes as ComponentPropsWithRef<'span'>)} ref={ref as Ref<HTMLSpanElement>} className="ads-label__text">{text}</span>}
      {/* Outside the <label>: inside, a button would be part of the name of the field. */}
      {info != null && info !== false && <span className="ads-label__info">{info}</span>}
      {actions != null && actions !== false && <span className="ads-label__actions">{actions}</span>}
    </div>
  )
}
