import { useEffect, useId, useRef, useState } from 'react'
import type { ComponentPropsWithRef, CSSProperties, MouseEvent } from 'react'
import { cx, devWarn } from '../../internal/devWarn'
import { HintText } from '../HintText'
import { Label } from '../Label'
import { CharacterCounter } from './CharacterCounter'
import { textAreaDefaults } from './TextArea.defaults'
import { getTextAreaIssues } from './TextArea.contract'
import './TextArea.css'

export interface TextAreaProps extends Omit<ComponentPropsWithRef<'textarea'>, 'children' | 'className' | 'style'> {
  /** What to write: "Message". It is always visible, and it is the name for screen readers. */
  label: string
  /** Muted text after the label: "(Optional)". Do not combine "(Optional)" with `required`. */
  sublabel?: string
  /** One short sentence under the field that helps before people write. `error` replaces it. */
  hint?: string
  /** Says how to fix the text: "Write at least one sentence." Sets `aria-invalid` and the error look. */
  error?: string
  /**
   * How many characters the text may have. Shows a counter that turns red above it. People can still
   * type or paste more, so nothing is lost: check `value.length` when they send the form.
   */
  characterLimit?: number
  /**
   * What screen readers say instead of "12/200". Set it to translate.
   * @default (count, limit) => '188 characters left' or '5 characters too many'
   */
  characterCountLabel?: (count: number, limit: number) => string
  /** Lines of text people see at first. Choose it for the answer you expect. Without it, the field is 112 px high. */
  rows?: number
  /**
   * Shows a handle in the corner that makes the field higher or lower. On touch screens it is not there.
   * @default true
   */
  resizable?: boolean
  /**
   * Native required validation. Shows a "*" that screen readers skip, because they say "required" on their own.
   * @default false
   */
  required?: boolean
  /**
   * Native disabled. The text is not sent, and is pale. Prefer `readOnly` for a text people may read or copy.
   * @default false
   */
  disabled?: boolean
  /** Class for the root wrapper (label, field and hint). Native attributes and `ref` go to the `<textarea>`. */
  className?: string
  /** Style for the root wrapper. */
  style?: CSSProperties
}

/**
 * A labeled field for several lines of text: a message, a description, a comment. It can show how
 * many characters are left. For one line, use TextInput.
 *
 * Use it controlled (`value` + `onChange`) or uncontrolled (`defaultValue`).
 * @example
 * ```tsx
 * import { TextArea } from '@joseebasanta/agentic-design-system'
 *
 * <TextArea label="Biography" sublabel="(Optional)" characterLimit={200}
 *   hint="People see it on your profile." value={bio} onChange={(event) => setBio(event.target.value)} />
 * ```
 */
export function TextArea(props: TextAreaProps) {
  const {
    label, sublabel, hint, error, characterLimit, characterCountLabel, rows,
    resizable = textAreaDefaults.resizable,
    required = textAreaDefaults.required,
    disabled = textAreaDefaults.disabled,
    className, style, id: requestedId, value, defaultValue, onChange,
    'aria-describedby': describedBy,
    ...attributes
  } = props
  devWarn('TextArea', getTextAreaIssues(props))

  const generatedId = useId()
  const id = requestedId ?? `ads-text-area-${generatedId}`
  const field = useRef<HTMLDivElement>(null)
  const textarea = () => field.current?.querySelector('textarea')

  const [typed, setTyped] = useState(() => String(defaultValue ?? '').length)
  const count = value === undefined ? typed : String(value).length
  const limited = characterLimit !== undefined
  const over = limited && count > characterLimit

  // A form reset gives the first text back. The browser does it after this event.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const reset = (event: Event) => {
      if (event.target !== textarea()?.form) return
      timer = setTimeout(() => setTyped(textarea()?.value.length ?? 0))
    }
    document.addEventListener('reset', reset)
    return () => { document.removeEventListener('reset', reset); clearTimeout(timer) }
  }, [])

  const failed = typeof error === 'string' && error.trim() !== ''
  const message = failed ? error : hint
  const describedByIds = [describedBy, message && `${id}-message`, limited && `${id}-count`].filter(Boolean).join(' ') || undefined

  // The line of the counter looks like a part of the text, so a click there starts writing too.
  // Not on mousedown: preventDefault there would turn off the resize handle.
  function focusText(event: MouseEvent) {
    if (!(event.target instanceof HTMLTextAreaElement)) textarea()?.focus()
  }

  return (
    <div className={cx(
      'ads-text-area',
      (failed || over) && 'ads-text-area--invalid',
      disabled && 'ads-text-area--disabled',
      resizable && !disabled && 'ads-text-area--resizable',
      className,
    )} style={style}>
      <Label htmlFor={id} sublabel={sublabel} required={required}>{label}</Label>
      {/* The mouse only: with a keyboard, people go to the text itself. */}
      <div ref={field} className="ads-text-area__field" onClick={focusText}
        // Says that the pale counter belongs to a disabled field. Contrast checkers read it too.
        role={disabled ? 'group' : undefined} aria-disabled={disabled || undefined}>
        <div className={cx('ads-text-area__box', rows !== undefined && 'ads-text-area__box--rows')}>
          <textarea
            {...attributes}
            id={id}
            rows={rows}
            value={value}
            defaultValue={defaultValue}
            required={required}
            disabled={disabled}
            aria-invalid={failed || over || undefined}
            aria-describedby={describedByIds}
            className="ads-type-paragraph-sm ads-text-area__text"
            onChange={(event) => { setTyped(event.target.value.length); onChange?.(event) }}
          />
          {(limited || resizable) && (
            <div className="ads-text-area__footer">
              {limited && <CharacterCounter id={`${id}-count`} count={count} limit={characterLimit} countLabel={characterCountLabel} disabled={disabled} />}
              {resizable && (
                <svg className="ads-text-area__handle" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                  <path d="M9.11 2 2 9.11M10 6.44 6.44 10" stroke="currentColor" />
                </svg>
              )}
            </div>
          )}
        </div>
      </div>
      {message && <HintText id={`${id}-message`} appearance={failed ? 'error' : 'neutral'} disabled={disabled}>{message}</HintText>}
    </div>
  )
}
