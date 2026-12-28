import { Button, ContentLabel, Icon, KeyIcon, StatusBadge } from '@joseebasanta/agentic-design-system'
import type { IconName, KeyIconColor } from '@joseebasanta/agentic-design-system'

interface ConnectedAppsProps {
  apps: { id: string; name: string; description: string; icon: IconName; color: KeyIconColor; connected: boolean }[]
  onToggle: (id: string) => void
}

/**
 * Settings in rows: what it is at the start, its state and button at the end.
 * - `aria-label` adds the name to each button, because "Connect" alone does not say what.
 */
export function ConnectedApps({ apps, onToggle }: ConnectedAppsProps) {
  return (
    <ul style={{ display: 'grid', gap: 'var(--ads-spacing-16)', margin: 0, padding: 0, listStyle: 'none', inlineSize: 'min(100%, 30rem)' }}>
      {apps.map(({ id, name, description, icon, color, connected }) => (
        <li key={id}>
          <ContentLabel media={<KeyIcon icon={<Icon name={icon} />} color={color} visualStyle="lighter" />} description={description}
            badge={connected && <StatusBadge status="success">Connected</StatusBadge>}
            actions={
              <Button size="x-small" appearance="neutral" visualStyle="stroke" aria-label={`${connected ? 'Disconnect' : 'Connect'} ${name}`}
                onClick={() => onToggle(id)}>{connected ? 'Disconnect' : 'Connect'}</Button>
            }>
            {name}
          </ContentLabel>
        </li>
      ))}
    </ul>
  )
}
