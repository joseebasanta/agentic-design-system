import { LinkButton, Pagination } from '@joseebasanta/agentic-design-system'

export type ArticleResultsProps = {
  /** The articles of this page, from the server. */
  articles: { id: string; title: string; summary: string; href: string }[]
  /** From the address: `?q=…&page=2`. */
  query: string
  page: number
  pageCount: number
}

/**
 * Results of a search, where each page has its own address.
 * - The pages are links, so Back works, and a page can be shared.
 * - The address keeps the search too, not only the page.
 */
export function ArticleResults({ articles, query, page, pageCount }: ArticleResultsProps) {
  return (
    <section aria-labelledby="results-title">
      <h2 id="results-title" className="ads-type-label-lg" style={{ margin: 0, color: 'var(--ads-color-text-strong-950)' }}>{`Results for “${query}”`}</h2>
      <ul style={{ display: 'grid', gap: 'var(--ads-spacing-16)', margin: 0, paddingInline: 0, paddingBlock: 'var(--ads-spacing-24)', listStyle: 'none' }}>
        {articles.map((article) => (
          <li key={article.id}>
            <LinkButton href={article.href} underline="interaction">{article.title}</LinkButton>
            <p className="ads-type-paragraph-sm" style={{ margin: 0, color: 'var(--ads-color-text-sub-600)' }}>{article.summary}</p>
          </li>
        ))}
      </ul>
      <Pagination aria-label="Pages of results" page={page} pageCount={pageCount} showPageLabel={false}
        getHref={(target) => `?${new URLSearchParams({ q: query, page: String(target) })}`} />
    </section>
  )
}
