import { LinkButton, Rating } from '@joseebasanta/agentic-design-system'

/**
 * The average rating of a product, under its title.
 * - The number is written, so nobody has to count stars.
 * - Without ratings it says so. Zero stars would look like a very bad product.
 */
export function ProductRating({ average, count, reviews, reviewsHref }: { average: number; count: number; reviews: number; reviewsHref: string }) {
  if (count === 0) return <p className="ads-type-paragraph-sm" style={{ margin: 0, color: 'var(--ads-color-text-sub-600)' }}>No ratings yet</p>
  const short = new Intl.NumberFormat('en', { notation: 'compact' }).format(count)
  return (
    <Rating value={average} actions={<LinkButton href={reviewsHref} appearance="neutral">{`${reviews} reviews`}</LinkButton>}>
      {`${average.toFixed(1)} · ${short} ratings`}
    </Rating>
  )
}
