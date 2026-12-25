import { useId } from 'react'
import { Avatar, AvatarGroup, LinkButton } from '@joseebasanta/agentic-design-system'
import type { AvatarColor } from '@joseebasanta/agentic-design-system'

export type ProjectMembersProps = {
  /** The first members. You do not need to load them all. */
  members: { name: string; photo?: string; color?: AvatarColor }[]
  /** Everyone, including the members above. */
  total: number
  /** Page with the full list. */
  href: string
}

/**
 * The members of a project.
 * - The heading names the group.
 * - `total` counts everyone, so "+9" is always right.
 * - "+9" is not a button. The link next to it opens the full list.
 */
export function ProjectMembers({ members, total, href }: ProjectMembersProps) {
  const headingId = useId()
  return (
    <section style={{ display: 'grid', gap: 'var(--ads-spacing-12)', justifyItems: 'start' }}>
      <h2 id={headingId} className="ads-type-label-md" style={{ margin: 0, color: 'var(--ads-color-text-strong-950)' }}>Members</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--ads-spacing-16)' }}>
        <AvatarGroup aria-labelledby={headingId} total={total}>
          {members.map(({ name, photo, color }) => <Avatar key={name} name={name} src={photo} color={color} />)}
        </AvatarGroup>
        <LinkButton href={href}>{`See all ${total} members`}</LinkButton>
      </div>
    </section>
  )
}
