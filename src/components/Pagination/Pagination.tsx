import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ComponentPropsWithRef, MouseEvent, ReactNode } from 'react'
import { Icon } from '../../icons'
import type { IconName } from '../../icons'
import { cx, devWarn } from '../../internal/devWarn'
import { useLinkComponent } from '../../provider/AdsProvider'
import { getPaginationIssues } from './Pagination.contract'
import { paginationDefaults } from './Pagination.defaults'
import { getCells, toPage, toPageCount } from './Pagination.pages'
import './Pagination.css'

export interface PaginationProps extends Omit<ComponentPropsWithRef<'nav'>, 'children' | 'color' | 'role'> {
  /** The current page. The first one is 1. */
  page: number
  /** How many pages there are: `Math.max(1, Math.ceil(total / pageSize))`. */
  pageCount: number
  /**
   * The address of a page, such as `` (page) => `/members?page=${page}` ``. Every page becomes a link, so
   * people can share it, go back and open it in a new tab. Uses the AdsProvider `linkComponent`.
   */
  getHref?: (page: number) => string
  /**
   * Runs with the page people choose. Without `getHref` the pages are buttons, for a list that
   * changes without a new address. Set `page` to the new value.
   */
  onPageChange?: (page: number) => void
  /**
   * Round cells. Match the shapes around them.
   * @default false
   */
  fullRadius?: boolean
  /**
   * Joins all cells in one border, like ButtonGroup.
   * @default false
   */
  joined?: boolean
  /**
   * The double arrows to the first and last page. Both are also in the numbers, so turn them off
   * when there is little room.
   * @default true
   */
  showFirstLast?: boolean
  /**
   * The arrows to the previous and next page. Most people use only these. They always show on a phone.
   * @default true
   */
  showPreviousNext?: boolean
  /**
   * Shows "Page 2 of 16" at the start. On a phone it always shows, in place of the numbers.
   * @default true
   */
  showPageLabel?: boolean
  /** One small control at the end, such as how many rows a page has. */
  trailingContent?: ReactNode
  /**
   * The text of `showPageLabel`, also announced when the page changes. `{page}` and `{pageCount}` are the numbers.
   * @default 'Page {page} of {pageCount}'
   */
  pageLabel?: string
  /**
   * What screen readers say for a number. `{page}` is the number.
   * @default 'Page {page}'
   */
  itemLabel?: string
  /**
   * Name of the double arrow at the start.
   * @default 'First page'
   */
  firstLabel?: string
  /**
   * Name of the arrow at the start.
   * @default 'Previous page'
   */
  previousLabel?: string
  /**
   * Name of the arrow at the end.
   * @default 'Next page'
   */
  nextLabel?: string
  /**
   * Name of the double arrow at the end.
   * @default 'Last page'
   */
  lastLabel?: string
  /**
   * The name of this navigation. Say what the pages are of when there are two: "Pages of members".
   * @default 'Pagination'
   */
  'aria-label'?: string
}

const fill = (template: string, page: number, pageCount: number) =>
  template.replaceAll('{pageCount}', String(pageCount)).replaceAll('{page}', String(page))

/**
 * Goes through a long list page by page, under a table or a list of results.
 * Use `getHref` when a page has its own address, and `onPageChange` when it has not.
 * @example
 * ```tsx
 * import { Pagination } from '@joseebasanta/agentic-design-system'
 *
 * <Pagination page={page} pageCount={16} onPageChange={setPage} />
 *
 * // Pages with their own address are links
 * <Pagination page={2} pageCount={16} getHref={(page) => `/members?page=${page}`} />
 * ```
 */
export function Pagination(props: PaginationProps) {
  const {
    page: requestedPage,
    pageCount: requestedPageCount,
    getHref,
    onPageChange,
    fullRadius = paginationDefaults.fullRadius,
    joined = paginationDefaults.joined,
    showFirstLast = paginationDefaults.showFirstLast,
    showPreviousNext = paginationDefaults.showPreviousNext,
    showPageLabel = paginationDefaults.showPageLabel,
    trailingContent,
    pageLabel = paginationDefaults.pageLabel,
    itemLabel = paginationDefaults.itemLabel,
    firstLabel = paginationDefaults.firstLabel,
    previousLabel = paginationDefaults.previousLabel,
    nextLabel = paginationDefaults.nextLabel,
    lastLabel = paginationDefaults.lastLabel,
    'aria-label': label = paginationDefaults['aria-label'],
    className,
    ...attributes
  } = props
  devWarn('Pagination', getPaginationIssues(props))
  const LinkComponent = useLinkComponent()
  const pageCount = toPageCount(requestedPageCount)
  const page = toPage(requestedPage, pageCount)
  const text = fill(pageLabel, page, pageCount)

  const list = useRef<HTMLUListElement>(null)
  const pressed = useRef(false)
  // The number people pressed can go away, and a link stops being one on the last page.
  // Without this, the keyboard would start at the top of the page again.
  useLayoutEffect(() => {
    if (!pressed.current) return
    pressed.current = false
    const active = document.activeElement
    if (active && active !== document.body && active.matches('a[href], button, [tabindex]')) return
    const current = list.current?.querySelector<HTMLElement>('[aria-current="page"]')
    // On a phone the numbers are hidden, so go to the arrow that still works.
    const target = current?.checkVisibility() ? current
      : [...list.current?.querySelectorAll<HTMLElement>('a[href], button:not([aria-disabled])') ?? []].find((control) => control.checkVisibility())
    target?.focus({ preventScroll: true })
  }, [page])

  // Say the new page, but nothing when the component first shows.
  const [announced, setAnnounced] = useState('')
  const lastPage = useRef(page)
  useEffect(() => {
    if (lastPage.current === page) return
    lastPage.current = page
    setAnnounced(text)
  }, [page, text])

  const control = (target: number, name: string, content: ReactNode, kind: string, unavailable = false) => {
    const current = kind === 'page' && target === page
    const shared = {
      'aria-label': name,
      'aria-current': current ? 'page' as const : undefined,
      className: cx('ads-type-label-sm', 'ads-pagination__cell', `ads-pagination__cell--${kind}`),
    }
    const choose = (event: MouseEvent) => {
      // Ctrl, Command and Shift open another tab or window. This one stays where it is.
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      if (unavailable || target === page) return
      pressed.current = true
      onPageChange?.(target)
    }
    if (!getHref) {
      return <button {...shared} type="button" aria-disabled={unavailable || undefined} onClick={choose}>{content}</button>
    }
    // A link without an address: HTML's way to say it is there, but not now.
    if (unavailable) return <a {...shared} role="link" aria-disabled="true">{content}</a>
    return <LinkComponent {...shared} href={getHref(target)} onClick={choose}>{content}</LinkComponent>
  }

  const arrow = (key: string, target: number, name: string, icon: IconName, unavailable: boolean, shown = true) => (
    <li key={key} className={cx('ads-pagination__item', !shown && 'ads-pagination__item--phone')}>
      {control(target, name, <Icon name={icon} size={20} />, 'arrow', unavailable)}
    </li>
  )
  const first = page === 1
  const last = page === pageCount

  return (
    <nav {...attributes} aria-label={label}
      className={cx('ads-pagination', joined ? 'ads-pagination--joined' : fullRadius && 'ads-pagination--full-radius',
        pageCount > 999 && 'ads-pagination--long', className)}>
      <div className="ads-pagination__row">
        {showPageLabel && <span className="ads-type-paragraph-sm ads-pagination__label">{text}</span>}
        <ul ref={list} className="ads-pagination__list">
          {showFirstLast && arrow('first', 1, firstLabel, 'arrow-left-double-line', first)}
          {/* Always there on a phone, where they are the only way to another page. */}
          {arrow('previous', Math.max(1, page - 1), previousLabel, 'arrow-left-s-line', first, showPreviousNext)}
          {getCells(page, pageCount).map((cell) => typeof cell === 'number' ? (
            <li key={cell} className="ads-pagination__item ads-pagination__item--number">
              {control(cell, fill(itemLabel, cell, pageCount), cell, 'page')}
            </li>
          ) : (
            <li key={cell} aria-hidden="true" className="ads-pagination__item ads-pagination__item--number">
              <span className="ads-type-label-sm ads-pagination__cell ads-pagination__cell--gap">…</span>
            </li>
          ))}
          {/* In place of the numbers when they do not fit. */}
          <li key="short" className="ads-type-paragraph-sm ads-pagination__item ads-pagination__item--short">{text}</li>
          {arrow('next', Math.min(pageCount, page + 1), nextLabel, 'arrow-right-s-line', last, showPreviousNext)}
          {showFirstLast && arrow('last', pageCount, lastLabel, 'arrow-right-double-line', last)}
        </ul>
        {trailingContent != null && trailingContent !== false && <div className="ads-pagination__trailing">{trailingContent}</div>}
      </div>
      <span role="status" className="ads-pagination__status">{announced}</span>
    </nav>
  )
}
