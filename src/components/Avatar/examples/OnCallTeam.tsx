import { Avatar } from '@joseebasanta/agentic-design-system'
import type { AvatarBottomStatus, AvatarColor } from '@joseebasanta/agentic-design-system'

export type TeamMember = {
  name: string
  status: AvatarBottomStatus
  photo?: string
  color?: AvatarColor
}

const statusText: Record<AvatarBottomStatus, string> = {
  online: 'Online',
  offline: 'Offline',
  busy: 'Busy',
  away: 'Away',
}

/**
 * Who can help right now.
 * - The dots differ only by color, so the status is also written.
 * - Name and status are text, so the avatar is `aria-hidden`.
 */
export function OnCallTeam({ members }: { members: TeamMember[] }) {
  return (
    <ul role="list" aria-label="On call" style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--ads-spacing-32)', margin: 0, padding: 0, listStyle: 'none' }}>
      {members.map(({ name, status, photo, color }) => (
        <li key={name} style={{ display: 'grid', justifyItems: 'center', gap: 'var(--ads-spacing-4)' }}>
          <Avatar aria-hidden size={56} name={name} src={photo} color={color} bottomStatus={status} />
          <span className="ads-type-label-sm" style={{ marginBlockStart: 'var(--ads-spacing-4)', color: 'var(--ads-color-text-strong-950)' }}>{name}</span>
          <span className="ads-type-paragraph-xs" style={{ color: 'var(--ads-color-text-sub-600)' }}>{statusText[status]}</span>
        </li>
      ))}
    </ul>
  )
}
