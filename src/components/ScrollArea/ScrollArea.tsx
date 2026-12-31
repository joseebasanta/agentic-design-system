import { useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import type { ComponentPropsWithRef, CSSProperties, ReactNode } from 'react'
import { cx, devWarn } from '../../internal/devWarn'
import { scrollAreaDefaults } from './ScrollArea.defaults'
import { getScrollAreaIssues } from './ScrollArea.contract'
import './ScrollArea.css'

/** Width of the strip around the scrollbar: medium 20, small 16, x-small 12 px. */
export type ScrollAreaSize = 'medium' | 'small' | 'x-small'
/** stroke: a white strip with a line. lighter: a gray strip with a darker scrollbar. */
export type ScrollAreaVisualStyle = 'stroke' | 'lighter'

export interface ScrollAreaProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'role' | 'tabIndex'> {
  /** The content that scrolls. Give it its own padding: the scrollbar stays at the edge. */
  children?: ReactNode
  /**
   * What the content is, such as "Team members". Screen readers say it when the keyboard stops
   * here to scroll. Required, unless `aria-labelledby` points to a visible heading.
   */
  'aria-label'?: string
  /**
   * The height at which it starts to scroll: pixels (`320`) or a CSS length (`"50vh"`). Leave it
   * out when the layout already limits the height, or when the content is only too wide.
   */
  maxHeight?: CSSProperties['maxBlockSize']
  /**
   * Width of the strip around the scrollbar: medium 20, small 16 or x-small 12 px. Use the smaller
   * ones in panels and cards.
   * @default 'medium'
   */
  size?: ScrollAreaSize
  /**
   * `stroke` is a white strip with a line, for content on white. `lighter` is a gray strip with a
   * darker scrollbar, for when people must notice that there is more.
   * @default 'stroke'
   */
  visualStyle?: ScrollAreaVisualStyle
}

/** What an untyped caller might pass. Removed, so it never reaches the DOM. */
type UnsupportedProps = { orientation?: unknown; role?: unknown; tabIndex?: unknown }

/**
 * A box with its own scrollbar, for content that is longer or wider than its place in the page: a
 * list in a card, a log, a wide table. The scrollbar appears only when the content does not fit.
 * `className` and `style` go to the box; `ref`, `onScroll` and other attributes go to the part that scrolls.
 * @example
 * ```tsx
 * import { ScrollArea } from '@joseebasanta/agentic-design-system'
 *
 * <ScrollArea aria-label="Team members" maxHeight={320}>
 *   <ul>…</ul>
 * </ScrollArea>
 * ```
 */
export function ScrollArea(props: ScrollAreaProps) {
  const {
    children, size = scrollAreaDefaults.size, visualStyle = scrollAreaDefaults.visualStyle, maxHeight, className, style, ref,
    'aria-label': label, 'aria-labelledby': labelledBy,
    orientation: _orientation, role: _role, tabIndex: _tabIndex, ...attributes
  } = props as ScrollAreaProps & UnsupportedProps
  devWarn('ScrollArea', getScrollAreaIssues(props))
  const viewport = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => viewport.current!, [])
  const [scrolls, setScrolls] = useState(false)

  // Only when the content does not fit, the keyboard needs a place to scroll it from.
  useLayoutEffect(() => {
    const area = viewport.current!
    const measure = () =>
      setScrolls(area.scrollHeight > area.clientHeight + 1 || area.scrollWidth > area.clientWidth + 1)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(area)
    observer.observe(area.firstElementChild!)
    return () => observer.disconnect()
  }, [])

  return (
    <div style={{ maxBlockSize: maxHeight, ...style }}
      className={cx('ads-scroll-area', `ads-scroll-area--${size}`, `ads-scroll-area--${visualStyle}`, className)}>
      <div {...attributes} ref={viewport} className="ads-scroll-area__viewport"
        {...(scrolls && { role: 'region', tabIndex: 0, 'aria-label': label, 'aria-labelledby': labelledBy })}>
        <div className="ads-scroll-area__content">{children}</div>
      </div>
    </div>
  )
}
