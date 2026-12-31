import { Avatar, ContentLabel, ScrollArea } from '@joseebasanta/agentic-design-system'

export interface TeamMember { name: string; email: string }

/** A list in a card: the title stays in view, and only the people scroll. */
export function TeamMembers({ members }: { members: TeamMember[] }) {
  return (
    <section
      style={{
        maxInlineSize: 360, overflow: 'hidden', border: '1px solid var(--ads-color-stroke-soft-200)',
        borderRadius: 'var(--ads-radius-16)', background: 'var(--ads-color-bg-white-0)', color: 'var(--ads-color-text-strong-950)',
      }}>
      <h2 id="team-members-title" className="ads-type-label-md"
        style={{ margin: 0, padding: 'var(--ads-spacing-16)', borderBlockEnd: '1px solid var(--ads-color-stroke-soft-200)' }}>
        Team members
      </h2>
      <ScrollArea aria-labelledby="team-members-title" maxHeight={280} size="small"
        style={{ borderRadius: '0 0 var(--ads-radius-16) var(--ads-radius-16)' }}>
        <ul style={{ display: 'grid', gap: 'var(--ads-spacing-16)', margin: 0, padding: 'var(--ads-spacing-16)', listStyle: 'none' }}>
          {members.map(member => (
            <li key={member.email}>
              <ContentLabel media={<Avatar name={member.name} size={40} />} description={member.email}>{member.name}</ContentLabel>
            </li>
          ))}
        </ul>
      </ScrollArea>
    </section>
  )
}
