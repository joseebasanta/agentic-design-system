import { TabMenu, TabMenuItem } from '@joseebasanta/agentic-design-system'

export type SettingsHeaderProps = {
  /** Every part of the settings has its own page. */
  pages: { name: string; href: string }[]
  /** The address of the page people are on. */
  currentHref: string
}

/** The top of every settings page. The tabs are links, so people can open one in a new window or go back. */
export function SettingsHeader({ pages, currentHref }: SettingsHeaderProps) {
  return (
    <header style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--ads-spacing-24)' }}>
      <div>
        <h1 className="ads-type-label-lg" style={{ margin: 0, color: 'var(--ads-color-text-strong-950)' }}>Settings</h1>
        <p className="ads-type-paragraph-sm" style={{ margin: 0, marginBlockStart: 'var(--ads-spacing-4)', color: 'var(--ads-color-text-sub-600)' }}>Manage your preferences and configure various options.</p>
      </div>
      <TabMenu aria-label="Settings">
        {pages.map(({ name, href }) => (
          <TabMenuItem key={href} href={href} aria-current={href === currentHref ? 'page' : undefined}>{name}</TabMenuItem>
        ))}
      </TabMenu>
    </header>
  )
}
