/** A page number, or a gap that stands for the pages in between. */
export type PaginationCell = number | 'gap-start' | 'gap-end'

/** Whole pages only, and always at least one. */
export function toPageCount(pageCount: unknown) {
  const count = Math.floor(Number(pageCount))
  return Number.isFinite(count) && count > 1 ? count : 1
}

/** The nearest page that exists. */
export function toPage(page: unknown, pageCount: number) {
  const number = Math.floor(Number(page))
  return Number.isNaN(number) ? 1 : Math.min(Math.max(number, 1), pageCount)
}

/**
 * Up to seven pages show all. From eight on there are always seven cells, so Next
 * stays in the same place: the first and last page, the current one and its neighbors.
 */
export function getCells(page: number, pageCount: number): PaginationCell[] {
  const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, index) => from + index)
  if (pageCount <= 7) return range(1, pageCount)
  if (page <= 4) return [...range(1, 5), 'gap-end', pageCount]
  if (page >= pageCount - 3) return [1, 'gap-start', ...range(pageCount - 4, pageCount)]
  return [1, 'gap-start', page - 1, page, page + 1, 'gap-end', pageCount]
}
