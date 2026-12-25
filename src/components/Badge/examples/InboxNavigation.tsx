import { Badge, Icon } from '@joseebasanta/agentic-design-system'
import type { IconName } from '@joseebasanta/agentic-design-system'

export type InboxNavigationProps = {
  items: { label: string; href: string; icon: IconName; unread?: number; isNew?: boolean }[]
}

/**
 * Links with the number of unread messages.
 * - The badge is inside the link, so the whole row is one target.
 * - No badge for zero. From 100 it shows "99+", and screen readers still hear the exact number.
 */
export function InboxNavigation({ items }: InboxNavigationProps) {
  return (
    <nav aria-label="Inbox">
      <ul style={{ display: 'grid', gap: 'var(--ads-spacing-4)', margin: 0, padding: 0, listStyle: 'none' }}>
        {items.map(({ label, href, icon, unread = 0, isNew }) => (
          <li key={label}>
            <a href={href} className="ads-type-label-sm" style={{
              display: 'flex', alignItems: 'center', gap: 'var(--ads-spacing-8)', padding: 'var(--ads-spacing-8)',
              color: 'var(--ads-color-text-strong-950)', textDecoration: 'none',
            }}>
              <Icon name={icon} size={20} />
              <span style={{ flex: 1 }}>{label}</span>
              {isNew && <Badge color="blue" size="small">New</Badge>}
              {unread > 0 && (
                <Badge color="red" visualStyle="filled" aria-label={`${unread} unread`}>
                  {unread > 99 ? '99+' : unread}
                </Badge>
              )}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
