import { useEffect, useRef, useState } from 'react'
import type { ComponentPropsWithRef } from 'react'
import { cx, devWarn } from '../../internal/devWarn'
import { characterCounterDefaults } from './TextArea.defaults'
import { getCharacterCounterIssues } from './TextArea.contract'
import './CharacterCounter.css'

export interface CharacterCounterProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  /** How many characters the text has: `text.length`. */
  count: number
  /** How many it may have. Above it, the counter turns red. It does not stop people from typing. */
  limit: number
  /**
   * What screen readers say instead of "12/200". Set it to translate.
   * @default (count, limit) => '188 characters left' or '5 characters too many'
   */
  countLabel?: (count: number, limit: number) => string
  /** Point the `aria-describedby` of the field to it, so screen readers say how much is left with the field. */
  id?: string
  /**
   * The field is disabled.
   * @default false
   */
  disabled?: boolean
}

function countInWords(count: number, limit: number) {
  const difference = Math.abs(limit - count)
  return `${difference} ${difference === 1 ? 'character' : 'characters'} ${count > limit ? 'too many' : 'left'}`
}

/** Long enough that a pause between words says nothing. */
const pause = 1000

/**
 * How long a text is, and how long it may be: "12/200". TextArea has it inside: set `characterLimit`
 * there. Use this one under another field with a limit.
 * @example
 * ```tsx
 * import { CharacterCounter, TextInput } from '@joseebasanta/agentic-design-system'
 *
 * <TextInput label="Page title" value={title} onChange={onTitleChange} aria-describedby="title-count" />
 * <CharacterCounter id="title-count" count={title.length} limit={60} />
 * ```
 */
export function CharacterCounter(props: CharacterCounterProps) {
  const { count, limit, countLabel, disabled = characterCounterDefaults.disabled, className, ...attributes } = props
  devWarn('CharacterCounter', getCharacterCounterIssues(props))
  const label = (countLabel ?? countInWords)(count, limit)

  // Said when people stop typing, and only near the limit: on every key it would talk over them.
  const [announced, setAnnounced] = useState('')
  const last = useRef(count)
  const near = limit - count <= limit / 10
  useEffect(() => {
    if (last.current === count) return
    const timer = setTimeout(() => {
      last.current = count
      setAnnounced(near && !disabled ? label : '')
    }, pause)
    return () => clearTimeout(timer)
  }, [count, near, disabled, label])

  return (
    <>
      <span {...attributes} className={cx(
        'ads-type-subheading-2xs ads-character-counter',
        count > limit && 'ads-character-counter--over',
        disabled && 'ads-character-counter--disabled',
        className,
      )}>
        <span aria-hidden="true">{count}/{limit}</span>
        <span className="ads-character-counter__visually-hidden">{label}</span>
      </span>
      {/* Outside, so a field that points to the counter does not read it twice. */}
      <span role="status" className="ads-character-counter__visually-hidden">{announced}</span>
    </>
  )
}
