import { useId } from 'react'
import type { ComponentPropsWithRef, ReactNode } from 'react'
import { cx, devWarn } from '../../internal/devWarn'
import { circularProgressBarSizes, getCircularProgressBarIssues, getProgressBarIssues, progressStatuses } from './ProgressBar.contract'
import { circularProgressBarDefaults, progressBarDefaults } from './ProgressBar.defaults'
import './ProgressBar.css'

export type ProgressStatus = 'information' | 'success' | 'warning' | 'error'
export type CircularProgressBarSize = 80 | 72 | 64 | 56 | 48

interface ProgressCommonProps {
  /** How far it is, from 0 to `max`. */
  value: number
  /**
   * The value when it is full. For 9 of 10, set `value={9} max={10}`.
   * @default 100
   */
  max?: number
  /**
   * The color. `success` when it is done, `warning` when it is almost full, `error` when it failed.
   * Also say it in words: not everybody sees the color.
   * @default 'information'
   */
  status?: ProgressStatus
  /** `id` of the text that names it, when that text is somewhere else. */
  'aria-labelledby'?: string
  /**
   * `progressbar` for something that goes on until it is done, such as an upload. `meter` for an
   * amount that goes up and down, such as storage.
   * @default 'progressbar'
   */
  role?: 'progressbar' | 'meter'
}

type NativeProps = Omit<ComponentPropsWithRef<'div'>, 'children' | 'color' | 'role' | 'title'
  | 'aria-label' | 'aria-labelledby' | 'aria-valuemin' | 'aria-valuemax' | 'aria-valuenow' | 'aria-valuetext'>

export interface ProgressBarProps extends ProgressCommonProps, NativeProps {
  /** What it is about, above the bar: "Storage". Without it, set `aria-label`, and the value goes to the end of the bar. */
  children?: string
  /** One sentence below the bar. It can have a small `LinkButton`. Only with `children`. */
  description?: ReactNode
  /**
   * Shows the value. Screen readers always hear it.
   * @default true
   */
  showValue?: boolean
  /** Text of the value: "9 of 10". Without it, it is the percentage. */
  valueLabel?: string
  /** The name for screen readers, when there are no `children`. */
  'aria-label'?: string
}

export interface CircularProgressBarProps extends ProgressCommonProps, NativeProps {
  /**
   * Width and height in pixels. 48 has no room for the number: write it next to the circle.
   * @default 80
   */
  size?: CircularProgressBarSize
  /**
   * Shows the value in the middle. Screen readers always hear it.
   * @default true
   */
  showValue?: boolean
  /** Text of the value, up to 5 characters: "9/10". Without it, it is the percentage. */
  valueLabel?: string
  /** The name for screen readers. Better: `aria-labelledby` with the `id` of the text next to it. */
  'aria-label'?: string
}

function useProgress({ value, max, valueLabel }: { value: number; max: number; valueLabel?: string }) {
  const full = Number.isFinite(max) && max > 0 ? max : 100
  const now = Math.min(full, Math.max(0, Number.isFinite(value) ? value : 0))
  const percent = (now / full) * 100
  // Down, so 100% only shows when it is done. The small number undoes 0.57 * 100 = 56.99999999999999.
  const text = valueLabel ?? `${Math.floor(percent + 1e-9)}%`
  return { percent, text, attributes: { 'aria-valuemin': 0, 'aria-valuemax': full, 'aria-valuenow': now, 'aria-valuetext': text } }
}

const toStatus = (status: ProgressStatus) => (progressStatuses.includes(status) ? status : 'information')

/**
 * Shows how far something is, such as an upload, or how much is used, such as storage.
 * Set `value` yourself. When you do not know how far it is, use `loading` on the button instead.
 * @example
 * ```tsx
 * import { LinkButton, ProgressBar } from '@joseebasanta/agentic-design-system'
 *
 * <ProgressBar value={imported} max={total}>Importing contacts</ProgressBar>
 *
 * // An amount, with a sentence below
 * <ProgressBar role="meter" value={9} max={10} valueLabel="9 of 10" status="warning"
 *   description={<><LinkButton size="small" href="/plans">Upgrade</LinkButton> to create more images.</>}>
 *   Images this month
 * </ProgressBar>
 *
 * // Only the bar
 * <ProgressBar value={80} aria-label="Uploading contract.pdf" />
 * ```
 */
export function ProgressBar(props: ProgressBarProps) {
  const {
    children, value, max = progressBarDefaults.max, status = progressBarDefaults.status, description,
    showValue = progressBarDefaults.showValue, valueLabel, role = progressBarDefaults.role,
    'aria-label': label, 'aria-labelledby': labelledBy, 'aria-describedby': describedBy, className, ...attributes
  } = props
  devWarn('ProgressBar', getProgressBarIssues(props))
  const id = useId()
  const progress = useProgress({ value, max, valueLabel })
  const hasLabel = Boolean(children)
  const hasDescription = hasLabel && description != null && description !== false && description !== ''
  // Hidden, because the bar already says it.
  const text = showValue && <span aria-hidden="true" className="ads-type-paragraph-xs ads-progress-bar__value">{progress.text}</span>

  return (
    <div {...attributes} className={cx('ads-progress-bar', !hasLabel && 'ads-progress-bar--inline', className)}>
      {hasLabel && (
        <div className="ads-progress-bar__header">
          <span id={`${id}-label`} className="ads-type-label-sm ads-progress-bar__label">{children}</span>
          {text}
        </div>
      )}
      <div {...progress.attributes} role={role}
        aria-label={labelledBy || (hasLabel && !label) ? undefined : label}
        aria-labelledby={labelledBy ?? (hasLabel && !label ? `${id}-label` : undefined)}
        aria-describedby={cx(hasDescription && `${id}-description`, describedBy) || undefined}
        className="ads-progress-bar__track">
        {progress.percent > 0 && (
          <div className={`ads-progress-bar__line ads-progress-bar__line--${toStatus(status)}`} style={{ inlineSize: `${progress.percent}%` }} />
        )}
      </div>
      {!hasLabel && text}
      {hasDescription && <div id={`${id}-description`} className="ads-type-paragraph-xs ads-progress-bar__description">{description}</div>}
    </div>
  )
}

/**
 * The same as ProgressBar, as a circle. Use it for one number that matters, next to its text,
 * such as how much of a setup is done.
 * @example
 * ```tsx
 * import { CircularProgressBar } from '@joseebasanta/agentic-design-system'
 *
 * <CircularProgressBar value={3} max={5} valueLabel="3/5" aria-labelledby="setup" />
 * <h2 id="setup">Set up your account</h2>
 * ```
 */
export function CircularProgressBar(props: CircularProgressBarProps) {
  const {
    value, max = circularProgressBarDefaults.max, status = circularProgressBarDefaults.status,
    size: requestedSize = circularProgressBarDefaults.size, showValue = circularProgressBarDefaults.showValue, valueLabel,
    role = circularProgressBarDefaults.role, className, ...attributes
  } = props
  devWarn('CircularProgressBar', getCircularProgressBarIssues(props))
  const size = circularProgressBarSizes.includes(requestedSize) ? requestedSize : circularProgressBarDefaults.size
  const progress = useProgress({ value, max, valueLabel })
  // Figma: the line is 8% of the size, and 14% at 48.
  const line = size * (size === 48 ? 0.14 : 0.08)
  const circle = { cx: size / 2, cy: size / 2, r: (size - line) / 2, fill: 'none', strokeWidth: line }

  return (
    <div {...attributes} {...progress.attributes} role={role}
      className={cx('ads-circular-progress-bar', `ads-circular-progress-bar--${size}`, className)}>
      <svg aria-hidden="true" width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="ads-circular-progress-bar__circle">
        <circle {...circle} className="ads-circular-progress-bar__track" />
        {/* Not with strokeDashoffset: Chromium then leaves stray pixels at some values. */}
        <circle {...circle} pathLength={100} strokeDasharray={`${progress.percent} 100`} strokeLinejoin="round"
          className={`ads-circular-progress-bar__line ads-circular-progress-bar__line--${toStatus(status)}`} />
      </svg>
      {showValue && size !== 48 && (
        <span aria-hidden="true" className={cx(size === 56 ? 'ads-type-label-xs' : 'ads-type-label-sm', 'ads-circular-progress-bar__value')}>{progress.text}</span>
      )}
    </div>
  )
}
