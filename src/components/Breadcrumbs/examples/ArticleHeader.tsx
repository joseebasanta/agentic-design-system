import { BreadcrumbItem, Breadcrumbs, Icon } from '@joseebasanta/agentic-design-system'

/**
 * The top of an article.
 * - Breadcrumbs go right above the page title.
 * - The last level has the same words as the title, and no `href`, because people are already there.
 * - The home icon keeps its name for screen readers.
 */
export function ArticleHeader() {
  return (
    <header style={{ display: 'grid', gap: 'var(--ads-spacing-24)' }}>
      <Breadcrumbs>
        <BreadcrumbItem href="#home" leadingIcon={<Icon name="home-smile-2-line" size={20} />} iconOnly>Home</BreadcrumbItem>
        <BreadcrumbItem href="#blog">Blog</BreadcrumbItem>
        <BreadcrumbItem>The power of minimalism in design</BreadcrumbItem>
      </Breadcrumbs>
      <h1 className="ads-type-title-h5" style={{ margin: 0 }}>The power of minimalism in design</h1>
    </header>
  )
}
