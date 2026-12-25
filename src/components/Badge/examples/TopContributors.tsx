import { Avatar, Badge, Icon } from '@joseebasanta/agentic-design-system'
import type { AvatarColor } from '@joseebasanta/agentic-design-system'

export type TopContributorsProps = {
  people: { name: string; role: string; photo?: string; color?: AvatarColor; votes: number; trend: 'up' | 'same' | 'down' }[]
}

const trends = {
  up: { color: 'green', icon: 'arrow-up-s-fill', words: 'more than last week' },
  same: { color: 'gray', icon: 'arrow-right-s-fill', words: 'the same as last week' },
  down: { color: 'red', icon: 'arrow-down-s-fill', words: 'fewer than last week' },
} as const

/**
 * People with their votes this week.
 * - The arrow shows the direction, so the color only repeats it.
 * - `aria-label` says the number and the direction in words.
 */
export function TopContributors({ people }: TopContributorsProps) {
  return (
    <ul style={{ display: 'grid', gap: 'var(--ads-spacing-16)', margin: 0, padding: 0, listStyle: 'none' }}>
      {people.map(({ name, role, photo, color, votes, trend }) => {
        const { color: badgeColor, icon, words } = trends[trend]
        return (
          <li key={name} style={{ display: 'flex', alignItems: 'center', gap: 'var(--ads-spacing-14)' }}>
            <Avatar aria-hidden name={name} src={photo} color={color} />
            <div style={{ flex: 1, minInlineSize: 0 }}>
              <div className="ads-type-label-sm" style={{ color: 'var(--ads-color-text-strong-950)' }}>{name}</div>
              <div className="ads-type-paragraph-xs" style={{ color: 'var(--ads-color-text-sub-600)' }}>{role}</div>
            </div>
            <Badge color={badgeColor} visualStyle="light" leadingIcon={<Icon name={icon} />}
              aria-label={`${votes} votes, ${words}`}>
              {votes}
            </Badge>
          </li>
        )
      })}
    </ul>
  )
}
