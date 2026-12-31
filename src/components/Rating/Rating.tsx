import { useId } from 'react'
import type { ComponentPropsWithRef, ReactNode } from 'react'
import { Icon } from '../../icons'
import { cx, devWarn } from '../../internal/devWarn'
import { HintText } from '../HintText'
import { Label } from '../Label'
import {
  getRatingBarIssues, getRatingInputIssues, getRatingIssues, ratingBarSymbols, ratingOrientations, ratingSymbols,
} from './Rating.contract'
import {
  ratingBarDefaults, ratingDefaults, ratingEmojiLabels, ratingEmojis, ratingInputDefaults, ratingOptionLabels,
} from './Rating.defaults'
import './Rating.css'

export type RatingSymbol = 'star' | 'heart'
export type RatingBarSymbol = 'emoji' | 'number' | RatingSymbol
/** An answer: 1 is the worst and 5 the best. */
export type RatingValue = 1 | 2 | 3 | 4 | 5

export interface RatingProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'role' | 'onClick' | 'onChange'> {
  /** The rating, from 0 to 5. It is drawn to the nearest half: 4.3 shows four and a half. */
  value: number
  /** Text after the symbols: "4.5 · 5.2K ratings". Write the number here, so people do not have to count. */
  children?: ReactNode
  /** One `LinkButton appearance="neutral"` after the text, such as "18 reviews". */
  actions?: ReactNode
  /**
   * `star` for the quality of something. `heart` for how much people like it or how they feel.
   * @default 'star'
   */
  symbol?: RatingSymbol
  /**
   * `vertical` puts the text below the symbols, for narrow places.
   * @default 'horizontal'
   */
  orientation?: 'horizontal' | 'vertical'
  /** What screen readers say for the symbols. Without it: "4.5 out of 5". Set it in other languages. */
  'aria-label'?: string
}

interface RatingFieldProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'defaultValue' | 'onChange' | 'role'> {
  /** The question: "How was your stay?". Without it, set `aria-labelledby` or `aria-label`. */
  label?: string
  /** Short muted text after the label: "(Optional)". */
  sublabel?: string
  /** One sentence below the label that helps to answer. */
  description?: ReactNode
  /** What to do when the answer is missing: "Choose a rating". Also marks the question as invalid. */
  error?: string
  /** Name of the answer when a form is sent. The form gets "1" to "5". */
  name?: string
  /** The answer, 1 to 5, when you keep it in state. `null` means no answer yet. */
  value?: RatingValue | null
  /** The answer at the start, when the component keeps it itself, as in a plain form. */
  defaultValue?: RatingValue
  /** Runs when people choose, with the number. */
  onValueChange?: (value: RatingValue) => void
  /**
   * People must answer. Shows a "*" after the label, and the browser checks it when the form is sent.
   * @default false
   */
  required?: boolean
  /**
   * Nobody can answer now. The answer is not sent with the form. To only show a rating, use `Rating`.
   * @default false
   */
  disabled?: boolean
  /** Names of the five options for screen readers, from the worst to the best. Without it: "1 out of 5" to "5 out of 5", or "Very bad" to "Very good" for emojis. */
  optionLabels?: readonly [string, string, string, string, string]
}

export interface RatingInputProps extends RatingFieldProps {
  /**
   * `star` for the quality of something. `heart` for how much people like it or how they feel.
   * @default 'star'
   */
  symbol?: RatingSymbol
}

export interface RatingBarComment extends Omit<ComponentPropsWithRef<'textarea'>, 'children' | 'aria-label'> {
  /** What to write there: "Tell us why". Screen readers read it, and it is the placeholder unless you set another. */
  label: string
}

export interface RatingBarProps extends RatingFieldProps {
  /**
   * `emoji` for a mood, `number` for a scale, `star` for the quality of something and `heart` for how
   * much people like it. With `number`, say in `description` which end is good.
   * @default 'emoji'
   */
  symbol?: RatingBarSymbol
  /** Adds a text area below the options, in the same frame. It takes the attributes of `<textarea>`, such as `name`, `value` and `onChange`. */
  comment?: RatingBarComment
}

const options = [1, 2, 3, 4, 5] as const

/** The outline with the filled shape over it. CSS decides how much of the filled one shows. */
function Shape({ symbol, fill }: { symbol: RatingSymbol; fill?: 'none' | 'half' | 'full' }) {
  return (
    <span className={cx('ads-rating-shape', `ads-rating-shape--${symbol}`, fill && `ads-rating-shape--${fill}`)}>
      <Icon name={`${symbol}-line`} size={20} className="ads-rating-shape__outline" />
      <Icon name={`${symbol}-fill`} size={20} className="ads-rating-shape__fill" />
    </span>
  )
}

/**
 * Shows a rating that already exists: the average of a product, or the stars of one review.
 * People cannot change it. To ask for a rating, use `RatingInput` or `RatingBar`.
 * @example
 * ```tsx
 * import { LinkButton, Rating } from '@joseebasanta/agentic-design-system'
 *
 * <Rating value={4.5} actions={<LinkButton href="#reviews" appearance="neutral">18 reviews</LinkButton>}>
 *   4.5 · 5.2K ratings
 * </Rating>
 *
 * // One review
 * <Rating value={review.stars} />
 * ```
 */
export function Rating(props: RatingProps) {
  const {
    value, children, actions, symbol: requestedSymbol = ratingDefaults.symbol, orientation: requestedOrientation = ratingDefaults.orientation,
    'aria-label': label, className, ...attributes
  } = props
  devWarn('Rating', getRatingIssues(props))
  const symbol = ratingSymbols.includes(requestedSymbol) ? requestedSymbol : ratingDefaults.symbol
  const orientation = ratingOrientations.includes(requestedOrientation) ? requestedOrientation : ratingDefaults.orientation
  const rating = Math.min(5, Math.max(0, Number.isFinite(value) ? value : 0))
  const halves = Math.round(rating * 2) / 2
  const hasText = children != null && children !== false && children !== ''

  return (
    <div {...attributes} className={cx('ads-rating', `ads-rating--${orientation}`, className)}>
      <span role="img" aria-label={label ?? `${Math.round(rating * 10) / 10} out of 5`} className="ads-rating__symbols">
        {options.map((option) => (
          <Shape key={option} symbol={symbol} fill={halves >= option ? 'full' : halves === option - 0.5 ? 'half' : 'none'} />
        ))}
      </span>
      {(hasText || actions) && (
        <span className="ads-rating__text">
          {hasText && <span className="ads-type-paragraph-sm">{children}</span>}
          {actions}
        </span>
      )}
    </div>
  )
}

/** The question, five native radio buttons and the error. The two public fields only change the look. */
function RatingField({
  look, symbol, comment, label, sublabel, description, error, name: requestedName, value, defaultValue, onValueChange,
  required = false, disabled = false, optionLabels, id: requestedId, className,
  'aria-label': ariaLabel, 'aria-labelledby': labelledBy, 'aria-describedby': describedBy,
  onChange: _onChange, ...attributes
}: RatingFieldProps & { look: 'cells' | 'bar'; symbol: RatingBarSymbol; comment?: RatingBarComment; onChange?: unknown }) {
  const generatedId = useId()
  const id = requestedId ?? `ads-rating-${generatedId}`
  const name = requestedName ?? id
  const invalid = typeof error === 'string' && error.trim() !== ''
  const hasDescription = description != null && description !== false && description !== ''
  const labels = symbol === 'emoji' ? ratingEmojiLabels : ratingOptionLabels
  const { label: commentLabel, className: commentClassName, ...commentProps } = comment ?? {}

  const group = (
    <div role="radiogroup"
      aria-label={label || labelledBy ? undefined : ariaLabel}
      aria-labelledby={labelledBy ?? (label ? `${id}-label` : undefined)}
      aria-describedby={cx(describedBy, hasDescription && `${id}-description`, invalid && `${id}-error`) || undefined}
      aria-required={required || undefined}
      aria-invalid={invalid || undefined}
      aria-disabled={disabled || undefined}
      className={`ads-rating-options ads-rating-options--${look} ads-rating-options--${symbol}`}>
      {options.map((option, index) => (
        <span key={option} className="ads-rating-option">
          <input type="radio" name={name} value={option} required={required} disabled={disabled}
            aria-label={optionLabels?.[index] || labels[index]}
            // With defaultValue the browser keeps the answer, so resetting the form works.
            {...(value !== undefined ? { checked: value === option } : { defaultChecked: defaultValue === option })}
            onChange={() => onValueChange?.(option)}
            className="ads-rating-option__input" />
          <span aria-hidden="true" className="ads-rating-option__symbol">
            {symbol === 'emoji' ? <span className="ads-rating-option__emoji">{ratingEmojis[index]}</span>
              : symbol === 'number' ? <span className="ads-type-label-sm">{option}</span>
                : <Shape symbol={symbol} />}
          </span>
        </span>
      ))}
    </div>
  )

  return (
    <div {...attributes} id={id} className={cx('ads-rating-field', disabled && 'ads-rating-field--disabled', className)}>
      {(label || hasDescription) && (
        <div className="ads-rating-field__header">
          {label && <Label id={`${id}-label`} sublabel={sublabel} required={required}>{label}</Label>}
          {hasDescription && <p id={`${id}-description`} className="ads-type-paragraph-sm ads-rating-field__description">{description}</p>}
        </div>
      )}
      {look === 'cells' ? group : (
        <div className="ads-rating-field__frame">
          {group}
          {comment && (
            <textarea placeholder={commentLabel} disabled={disabled} {...commentProps} aria-label={commentLabel}
              className={cx('ads-type-paragraph-sm ads-rating-field__comment', commentClassName)} />
          )}
        </div>
      )}
      {invalid && <HintText id={`${id}-error`} appearance="error">{error}</HintText>}
    </div>
  )
}

/**
 * Asks for a rating with five big stars or hearts, as the main question of a review or a survey.
 * It works like radio buttons: Tab goes in, and the arrow keys choose. Keep the answer with `value`
 * and `onValueChange`, or let a form read it with `name`.
 *
 * Use `RatingBar` for emojis or numbers, or for a rating with a comment. Use `Rating` to only show one.
 * @example
 * ```tsx
 * import { RatingInput } from '@joseebasanta/agentic-design-system'
 *
 * const [rating, setRating] = useState<RatingValue | null>(null)
 *
 * <RatingInput label="Your rating" required value={rating} onValueChange={setRating} error={error} />
 * ```
 */
export function RatingInput({ symbol: requestedSymbol = ratingInputDefaults.symbol, ...props }: RatingInputProps) {
  devWarn('RatingInput', getRatingInputIssues({ symbol: requestedSymbol, ...props }))
  const symbol = ratingSymbols.includes(requestedSymbol) ? requestedSymbol : ratingInputDefaults.symbol
  return <RatingField {...props} comment={undefined} symbol={symbol} look="cells" />
}

/**
 * Asks for quick feedback with five options in one bar: emojis, numbers, stars or hearts. With
 * `comment`, people can write why in the same frame. It works like radio buttons, as `RatingInput`.
 * @example
 * ```tsx
 * import { RatingBar } from '@joseebasanta/agentic-design-system'
 *
 * <RatingBar label="How is your day?" value={mood} onValueChange={setMood}
 *   comment={{ label: 'Tell us why', value: reason, onChange: (event) => setReason(event.target.value) }} />
 *
 * // In a plain form, with numbers
 * <RatingBar symbol="number" name="communication" label="Communication" description="1 is poor and 5 is excellent." />
 * ```
 */
export function RatingBar({ symbol: requestedSymbol = ratingBarDefaults.symbol, ...props }: RatingBarProps) {
  devWarn('RatingBar', getRatingBarIssues({ symbol: requestedSymbol, ...props }))
  const symbol = ratingBarSymbols.includes(requestedSymbol) ? requestedSymbol : ratingBarDefaults.symbol
  return <RatingField {...props} symbol={symbol} look="bar" />
}
