import { ActivityFeed, ActivityFeedItem, Avatar, CompactAvatarGroup } from '@joseebasanta/agentic-design-system'
import type { AvatarColor } from '@joseebasanta/agentic-design-system'

type Person = { name: string; photo?: string; color?: AvatarColor }

export type SharedReportProps = {
  author: Person
  report: string
  /** The first people it was shared with. */
  sharedWith: Person[]
  /** Everyone it was shared with. */
  total: number
}

/**
 * One row of an activity feed: who shared a report, and with whom.
 * - The row hides its own avatar from screen readers, because the sentence names the person.
 * - The small group sits under the sentence and has its own name.
 */
export function SharedReport({ author, report, sharedWith, total }: SharedReportProps) {
  return (
    <ActivityFeed aria-label="Activity">
      <ActivityFeedItem
        avatar={<Avatar size={32} name={author.name} src={author.photo} color={author.color} />}
        title={<><strong>{author.name}</strong> shared <strong>{report}</strong></>}
        time="4 min ago"
        dateTime="2026-03-21T03:12Z"
      >
        <CompactAvatarGroup aria-label="Shared with" visualStyle="stroke" total={total}>
          {sharedWith.map(({ name, photo, color }) => <Avatar key={name} name={name} src={photo} color={color} />)}
        </CompactAvatarGroup>
      </ActivityFeedItem>
    </ActivityFeed>
  )
}
