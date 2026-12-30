import { useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import type { ComponentPropsWithRef, CSSProperties, ReactNode, Ref } from 'react'
import { cx, devWarn } from '../../internal/devWarn'
import { HintText } from '../HintText'
import { getRangeSliderIssues, getSliderIssues, sliderValueDisplays } from './Slider.contract'
import { rangeSliderDefaults, sliderDefaults } from './Slider.defaults'
import './Slider.css'

export type SliderValueDisplay = 'text' | 'tooltip' | 'none'

export interface SliderMark {
  /** Where it is, from `min` to `max`, on a step. */
  value: number
  /** One short text: "10 TB". */
  label: string
}

export interface SliderRange {
  /** The lower number. */
  start: number
  /** The higher number. It can be the same as `start`. */
  end: number
}

interface SharedSliderProps {
  /** What the number is, above the track: "Nightly rate". Leave it out only when a title is already there, and point `aria-labelledby` to it. */
  label?: string
  /** Muted text after the label: "(Optional)", or the unit. */
  sublabel?: string
  /** One short sentence under the slider. */
  hint?: string
  /**
   * The lowest number.
   * @default 0
   */
  min?: number
  /**
   * The highest number.
   * @default 100
   */
  max?: number
  /**
   * How far one arrow key moves. Use a step that people care about: 10 for a price, not 1.
   * @default 1
   */
  step?: number
  /** Writes a number the way people read it: `(value) => '$' + value`. Screen readers say it too. */
  formatValue?: (value: number) => string
  /**
   * Where the number shows: `text` next to the label, `tooltip` above the thumb, or `none` when you
   * write it yourself.
   * @default 'text'
   */
  valueDisplay?: SliderValueDisplay
  /** Up to about seven stops with a text under the track. Each one must be a value people can choose. */
  marks?: SliderMark[]
  /**
   * People cannot move it, and a form does not send it.
   * @default false
   */
  disabled?: boolean
  /** Class for the root element. */
  className?: string
  /** Style for the root element. */
  style?: CSSProperties
}

type ManagedInputAttributes = 'type' | 'size' | 'children' | 'onChange' | 'value' | 'defaultValue' | 'min' | 'max' | 'step'
  | 'required' | 'checked' | 'defaultChecked' | 'placeholder' | 'aria-valuetext' | keyof SharedSliderProps

export interface SliderProps extends SharedSliderProps, Omit<ComponentPropsWithRef<'input'>, ManagedInputAttributes> {
  /** The number. Use it with `onValueChange`. */
  value?: number
  /**
   * The number at the start, when a plain form reads it by its `name`.
   * @default min
   */
  defaultValue?: number
  /** Runs with every number while people move it. Show the result of the number with it. */
  onValueChange?: (value: number) => void
  /** Runs once, when people let go or press a key. Use it to save, or to search. */
  onValueCommit?: (value: number) => void
  /** Name of the number in a form. */
  name?: string
}

export interface RangeSliderProps extends SharedSliderProps, Omit<ComponentPropsWithRef<'div'>, 'children' | 'onChange' | 'defaultValue' | 'role' | keyof SharedSliderProps> {
  /** The two numbers: `{ start: 100, end: 300 }`. Use it with `onValueChange`. */
  value?: SliderRange
  /**
   * The two numbers at the start, when a plain form reads them.
   * @default { start: min, end: max }
   */
  defaultValue?: SliderRange
  /** Runs with every change while people move a thumb. */
  onValueChange?: (value: SliderRange) => void
  /** Runs once, when people let go or press a key. Use it to save, or to search. */
  onValueCommit?: (value: SliderRange) => void
  /** Name of the lower number in a form. */
  startName?: string
  /** Name of the higher number in a form. */
  endName?: string
  /**
   * What screen readers say for the first thumb. Translate it with your page.
   * @default 'Minimum'
   */
  startLabel?: string
  /**
   * What screen readers say for the second thumb.
   * @default 'Maximum'
   */
  endLabel?: string
}

interface Scale { min: number; max: number; step: number }

const within = (value: number | undefined, { min, max }: Scale, fallback: number) => (
  value !== undefined && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback
)

/** From 0 to 1. */
const toPart = (value: number, { min, max }: Scale) => (max > min ? (value - min) / (max - min) : 0)

/** The native input. It is invisible, and lies over the track that people see. */
function NativeRange({ scale, value, onMove, onLetGo, onReset, inputRef, className, ...attributes }: Omit<ComponentPropsWithRef<'input'>, 'onReset' | 'value'> & {
  scale: Scale
  value: number
  onMove: (value: number) => void
  onLetGo: () => void
  onReset: () => void
  inputRef?: Ref<HTMLInputElement>
}) {
  const input = useRef<HTMLInputElement>(null)
  useImperativeHandle(inputRef, () => input.current!, [])
  const latest = useRef({ onLetGo, onReset })
  useLayoutEffect(() => { latest.current = { onLetGo, onReset } })

  useEffect(() => {
    // React's onChange is the browser's "input" event. This one comes only when people let go.
    const element = input.current!
    const letGo = () => latest.current.onLetGo()
    element.addEventListener('change', letGo)
    return () => element.removeEventListener('change', letGo)
  }, [])

  useEffect(() => {
    const owner = input.current!.form
    if (!owner) return
    // The browser resets its own fields after this event.
    const reset = () => { setTimeout(() => latest.current.onReset()) }
    owner.addEventListener('reset', reset)
    return () => owner.removeEventListener('reset', reset)
  }, [attributes.form])

  return (
    <input {...attributes} ref={input} type="range" min={scale.min} max={scale.max} step={scale.step} value={value}
      onChange={(event) => onMove(event.currentTarget.valueAsNumber)} className={cx('ads-slider__input', className)} />
  )
}

/** Keeps the tooltips inside the slider, and next to each other when two of them meet. */
function placeTooltips(layer: HTMLElement) {
  const width = layer.clientWidth
  const tips = Array.from(layer.children, (child) => {
    const tip = child as HTMLElement
    const center = 8 + Number(tip.dataset.part) * (width - 16)
    // One more, because offsetWidth is rounded.
    const half = (tip.offsetWidth + 1) / 2
    return { tip, center, half, at: Math.max(half, Math.min(width - half, center)) }
  })
  const [first, second] = tips
  if (first && second) {
    const apart = first.half + second.half + 4
    const missing = apart - (second.at - first.at)
    if (missing > 0) {
      first.at = Math.min(width - second.half - apart, Math.max(first.half, first.at - missing / 2))
      second.at = first.at + apart
    }
  }
  for (const { tip, center, half, at } of tips) {
    tip.style.setProperty('--ads-slider-tip', `${at - half}px`)
    // The point stays above the thumb, as far as its own box goes.
    tip.style.setProperty('--ads-slider-point', `${Math.max(4, Math.min(2 * half - 12, center - at + half - 4))}px`)
  }
}

interface FrameProps extends SharedSliderProps {
  /** The numbers to show: one, or the lower and the higher one. */
  values: number[]
  /** The numbers and the steps between them. */
  scale: Scale
  /** Puts the text in a `<label>` for one input, or in plain text that names the group. */
  renderLabel: (text: ReactNode) => ReactNode
  /** The `id` of the hint. */
  hintId: string
  /** The native inputs. */
  children: ReactNode
}

/** What people see. Screen readers and the keyboard use the native inputs. */
function Frame({ values, scale, label, sublabel, renderLabel, hint, hintId, formatValue = String, valueDisplay = sliderDefaults.valueDisplay, marks, disabled, children }: FrameProps) {
  const display = sliderValueDisplays.includes(valueDisplay) ? valueDisplay : 'text'
  const tooltips = useRef<HTMLSpanElement>(null)
  const parts = values.map((value) => toPart(value, scale))
  const texts = values.map((value) => formatValue(value))
  const from = parts.length > 1 ? parts[0]! : undefined
  const to = parts.at(-1)!

  useLayoutEffect(() => { if (tooltips.current) placeTooltips(tooltips.current) })
  useEffect(() => {
    const layer = tooltips.current
    if (!layer) return
    const observer = new ResizeObserver(() => placeTooltips(layer))
    observer.observe(layer)
    return () => observer.disconnect()
  }, [display])

  return (
    <>
      {(label || display === 'text') && (
        <div className="ads-type-paragraph-xs ads-slider__header">
          {/* The space keeps the words apart in the name: "Price (per night)". */}
          {label && renderLabel(<>{label}{sublabel && <>{' '}<span className="ads-slider__sublabel">{sublabel}</span></>}</>)}
          {display === 'text' && <span className="ads-slider__value" aria-hidden="true">{texts.join(' – ')}</span>}
        </div>
      )}
      <div className={cx('ads-slider__area', disabled && 'ads-slider__area--disabled', display === 'tooltip' && 'ads-slider__area--tooltip')}
        style={{ '--ads-slider-from': from ?? 0, '--ads-slider-to': to, '--ads-slider-split': getSplit(parts) } as CSSProperties}>
        {children}
        <span className={cx('ads-slider__track', from !== undefined && 'ads-slider__track--range')} aria-hidden="true">
          <span className="ads-slider__fill" />
          {from !== undefined && <span className="ads-slider__thumb ads-slider__thumb--start" />}
          <span className="ads-slider__thumb ads-slider__thumb--end" />
          {display === 'tooltip' && (
            <span ref={tooltips} className="ads-slider__tooltips">
              {/* Two thumbs at the same place need one tooltip. */}
              {(from === to ? texts.slice(1) : texts).map((text, index) => (
                <span key={index} data-part={from === to ? to : parts[index]} className="ads-type-paragraph-xs ads-slider__tooltip">{text}</span>
              ))}
            </span>
          )}
        </span>
        {marks && marks.length > 0 && (
          <span className="ads-slider__marks" aria-hidden="true">
            {marks.map((mark) => {
              const at = toPart(within(mark.value, scale, scale.min), scale)
              return (
                <span key={mark.value} style={{ '--ads-slider-at': at } as CSSProperties} className={cx('ads-type-label-xs', 'ads-slider__mark',
                  at === 0 && 'ads-slider__mark--first', at === 1 && 'ads-slider__mark--last', values.includes(mark.value) && 'ads-slider__mark--current')}>
                  {mark.label}
                </span>
              )
            })}
          </span>
        )}
      </div>
      {hint && <HintText id={hintId} disabled={disabled}>{hint}</HintText>}
    </>
  )
}

/** Each thumb of a range owns the track up to the middle between them. At an end, only one of them can still move. */
function getSplit([start, end]: number[]) {
  if (start === undefined || end === undefined || start !== end || (start > 0 && start < 1)) return `calc(8px + ${((start ?? 0) + (end ?? 0)) / 2} * (100% - 16px))`
  return start === 0 ? '0%' : '100%'
}

/**
 * People choose one number by moving a thumb, when about right is good enough: a budget, a volume,
 * a level. Use TextInput when they know the exact number, and RangeSlider for a lowest and a highest one.
 * @example
 * ```tsx
 * import { Slider } from '@joseebasanta/agentic-design-system'
 *
 * <Slider label="Nightly rate" min={50} max={500} step={10} formatValue={(value) => `$${value}`}
 *   value={rate} onValueChange={setRate} />
 *
 * // In a plain form
 * <Slider label="Volume" name="volume" defaultValue={40} />
 * ```
 */
export function Slider(props: SliderProps) {
  const {
    label, sublabel, hint, min = sliderDefaults.min, max = sliderDefaults.max, step = sliderDefaults.step, formatValue, valueDisplay, marks,
    disabled = sliderDefaults.disabled, value: controlled, defaultValue, onValueChange, onValueCommit, className, style, id: requestedId, ref,
    'aria-describedby': describedBy, 'aria-label': ariaLabel, 'aria-labelledby': labelledBy, ...attributes
  } = props
  devWarn('Slider', getSliderIssues(props))
  // Type checked away, but untyped code can pass it. The slider has its own.
  delete (attributes as { onChange?: unknown }).onChange
  const ownId = useId()
  const id = requestedId ?? ownId
  const scale = { min, max, step }
  const start = within(defaultValue, scale, min)
  const [inner, setInner] = useState(start)
  const value = controlled === undefined ? within(inner, scale, min) : within(controlled, scale, min)
  const moved = useRef<number>(undefined)

  function move(next: number) {
    moved.current = next
    setInner(next)
    onValueChange?.(next)
  }
  function letGo() {
    if (moved.current === undefined) return
    onValueCommit?.(moved.current)
    moved.current = undefined
  }

  return (
    <div className={cx('ads-slider', className)} style={style}>
      <Frame values={[value]} scale={scale} label={label} sublabel={sublabel} hint={hint} hintId={`${id}-hint`} formatValue={formatValue}
        valueDisplay={valueDisplay} marks={marks} disabled={disabled}
        renderLabel={(text) => <label htmlFor={id} className="ads-slider__label">{text}</label>}>
        <NativeRange {...attributes} id={id} inputRef={ref} scale={scale} value={value} disabled={disabled} onMove={move} onLetGo={letGo}
          onReset={() => { setInner(start) }}
          aria-label={ariaLabel} aria-labelledby={labelledBy}
          aria-describedby={cx(hint && `${id}-hint`, describedBy) || undefined}
          aria-valuetext={formatValue?.(value)} className="ads-slider__input--end" />
      </Frame>
    </div>
  )
}

/**
 * People choose a lowest and a highest number with two thumbs on one track, such as a price range
 * in a filter. Use Slider for one number, and DateRangePicker for dates.
 * @example
 * ```tsx
 * import { RangeSlider } from '@joseebasanta/agentic-design-system'
 *
 * <RangeSlider label="Price" min={0} max={1000} step={50} formatValue={(value) => `$${value}`}
 *   value={price} onValueChange={setPrice} onValueCommit={search} />
 *
 * // In a plain form
 * <RangeSlider label="Age" startName="minAge" endName="maxAge" defaultValue={{ start: 18, end: 65 }} />
 * ```
 */
export function RangeSlider(props: RangeSliderProps) {
  const {
    label, sublabel, hint, min = rangeSliderDefaults.min, max = rangeSliderDefaults.max, step = rangeSliderDefaults.step, formatValue, valueDisplay, marks,
    disabled = rangeSliderDefaults.disabled, value: controlled, defaultValue, onValueChange, onValueCommit, startName, endName,
    startLabel = rangeSliderDefaults.startLabel, endLabel = rangeSliderDefaults.endLabel, className, id: requestedId,
    'aria-describedby': describedBy, 'aria-label': ariaLabel, 'aria-labelledby': labelledBy, ...attributes
  } = props
  devWarn('RangeSlider', getRangeSliderIssues(props))
  delete (attributes as { onChange?: unknown }).onChange
  const ownId = useId()
  const id = requestedId ?? ownId
  const scale = { min, max, step }
  const toRange = (range: SliderRange | undefined): SliderRange => {
    const start = within(range?.start, scale, min)
    return { start, end: Math.max(start, within(range?.end, scale, max)) }
  }
  const [inner, setInner] = useState(() => toRange(defaultValue))
  const { start, end } = toRange(controlled ?? inner)
  const moved = useRef<SliderRange>(undefined)

  function move(next: SliderRange) {
    // One thumb stops at the other.
    if (next.start === start && next.end === end) return
    moved.current = next
    setInner(next)
    onValueChange?.(next)
  }
  function letGo() {
    if (moved.current === undefined) return
    onValueCommit?.(moved.current)
    moved.current = undefined
  }
  const shared = {
    scale, disabled, onLetGo: letGo,
    'aria-describedby': cx(hint && `${id}-hint`, describedBy) || undefined,
  }

  return (
    <div {...attributes} id={id} role="group" className={cx('ads-slider', className)}
      aria-label={labelledBy ? undefined : ariaLabel}
      aria-labelledby={labelledBy ?? (label && !ariaLabel ? `${id}-label` : undefined)}>
      <Frame values={[start, end]} scale={scale} label={label} sublabel={sublabel} hint={hint} hintId={`${id}-hint`} formatValue={formatValue}
        valueDisplay={valueDisplay} marks={marks} disabled={disabled}
        renderLabel={(text) => <span id={`${id}-label`} className="ads-slider__label">{text}</span>}>
        <NativeRange {...shared} name={startName} value={start} aria-label={startLabel} aria-valuetext={formatValue?.(start)}
          onMove={(next) => move({ start: Math.min(next, end), end })} onReset={() => setInner(toRange(defaultValue))} className="ads-slider__input--start" />
        <NativeRange {...shared} name={endName} value={end} aria-label={endLabel} aria-valuetext={formatValue?.(end)}
          onMove={(next) => move({ start, end: Math.max(next, start) })} onReset={() => {}} className="ads-slider__input--end ads-slider__input--above" />
      </Frame>
    </div>
  )
}
