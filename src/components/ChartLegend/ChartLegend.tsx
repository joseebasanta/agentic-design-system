import type { ComponentPropsWithRef, ReactNode } from 'react'
import { cx, devWarn } from '../../internal/devWarn'
import { chartLegendDefaults, chartLegendDotDefaults } from './ChartLegend.defaults'
import {
  chartLegendColors, getChartLegendDotIssues, getChartLegendIssues, getChartLegendItemIssues,
} from './ChartLegend.contract'
import './ChartLegend.css'

export type ChartLegendColor = 'gray' | 'light-gray' | 'blue' | 'orange' | 'red' | 'green' | 'yellow' | 'purple' | 'sky' | 'pink' | 'teal'
/** Width and height in pixels, with the space around the dot. */
export type ChartLegendDotSize = 20 | 16

export interface ChartLegendProps extends Omit<ComponentPropsWithRef<'ul'>, 'children' | 'role'> {
  /** `ChartLegendItem`s, in the same order as in the chart. */
  children: ReactNode
  /** What the colors show: "Budget". Use `aria-labelledby` when the chart has a visible title. */
  'aria-label'?: string
}

export interface ChartLegendItemProps extends Omit<ComponentPropsWithRef<'li'>, 'children' | 'color' | 'onClick'> {
  /** Name of the series: "Income". A value can follow it: "Income: $4,200". */
  children: ReactNode
  /** Color of the series in the chart. The page lists the token of each color. */
  color: ChartLegendColor
  /**
   * The series has no data yet. The dot turns light gray and the name stays readable.
   * @default false
   */
  disabled?: boolean
}

export interface ChartLegendDotProps extends Omit<ComponentPropsWithRef<'span'>, 'children' | 'color' | 'role' | 'onClick'> {
  /** Color of the series in the chart. */
  color: ChartLegendColor
  /**
   * Width and height in pixels: 16 next to 12 px text, 20 next to 14 px text. The dot itself does not change.
   * @default 16
   */
  size?: ChartLegendDotSize
}

/**
 * The colors of a chart with their names. Write it in the order of the chart, above or below it.
 *
 * With one series, the title is enough. With more than five, group the small ones or write the names
 * next to the lines.
 * @example
 * ```tsx
 * import { ChartLegend, ChartLegendItem } from '@joseebasanta/agentic-design-system'
 *
 * <ChartLegend aria-label="Budget">
 *   <ChartLegendItem color="blue">Income</ChartLegendItem>
 *   <ChartLegendItem color="sky">Expenses</ChartLegendItem>
 * </ChartLegend>
 * ```
 */
export function ChartLegend(props: ChartLegendProps) {
  const { children, className, ...attributes } = props
  devWarn('ChartLegend', getChartLegendIssues(props))
  // Safari does not announce a list without bullets as a list, unless it has the role.
  return <ul role="list" {...attributes} className={cx('ads-chart-legend', className)}>{children}</ul>
}

/**
 * One color of a ChartLegend with its name. It is text, not a button: to show or hide a series, use a Checkbox.
 * @example
 * ```tsx
 * <ChartLegendItem color="purple">Scheduled</ChartLegendItem>
 * ```
 */
export function ChartLegendItem(props: ChartLegendItemProps) {
  const { children, color, disabled = chartLegendDefaults.disabled, className, ...attributes } = props
  devWarn('ChartLegendItem', getChartLegendItemIssues(props))
  return (
    <li {...attributes} className={cx('ads-type-label-xs ads-chart-legend__item', className)}>
      <ChartLegendDot color={disabled ? 'light-gray' : color} />
      <span className="ads-chart-legend__text">{children}</span>
    </li>
  )
}

/**
 * Only the dot of a ChartLegendItem, for a tooltip or a table with the numbers of a chart. Screen
 * readers skip it, so always write the name next to it.
 * @example
 * ```tsx
 * <th scope="row"><ChartLegendDot color="blue" size={20} /> Income</th>
 * ```
 */
export function ChartLegendDot(props: ChartLegendDotProps) {
  const { color, size = chartLegendDotDefaults.size, className, ...attributes } = props
  devWarn('ChartLegendDot', getChartLegendDotIssues(props))
  const known = chartLegendColors.find((option) => option === color) ?? 'gray'
  return <span aria-hidden="true" {...attributes}
    className={cx('ads-chart-legend-dot', size === 20 && 'ads-chart-legend-dot--20', `ads-chart-legend-dot--${known}`, className)} />
}
