import { useId, useState } from 'react'
import {
  ActivityFeed, ActivityFeedComment, ActivityFeedFile, ActivityFeedFilter, ActivityFeedItem, ActivityFeedStatus,
  CompactButton, Icon, LinkButton,
} from '@joseebasanta/agentic-design-system'
import type { ActivityFeedStatusValue, IconName } from '@joseebasanta/agentic-design-system'

type Kind = 'file' | 'comment' | 'task' | 'risk'

export type Activity = {
  id: string
  kind: Kind
  who: string
  /** What happened: "uploaded". */
  action: string
  /** What it happened to: "Q2 financial report". */
  target?: string
  /** Already formatted for the reader: "4 min ago". */
  time: string
  dateTime: string
  files?: { name: string; size: string; href: string }[]
  comment?: string
  results?: { text: string; status: ActivityFeedStatusValue }[]
}

export type ActivityPanelProps = {
  /** Newest first. */
  activities: Activity[]
  onReply: (id: string) => void
  onMore: (id: string) => void
}

const filters: { kind: Kind | 'all'; label: string; icon?: IconName }[] = [
  { kind: 'all', label: 'All activity' },
  { kind: 'file', label: 'Files', icon: 'file-list-2-line' },
  { kind: 'comment', label: 'Comments', icon: 'chat-1-line' },
  { kind: 'task', label: 'Tasks', icon: 'select-box-circle-line' },
  { kind: 'risk', label: 'Risk alerts', icon: 'error-warning-line' },
]

const initials = (name: string) => name.split(' ').map((word) => word[0]).slice(0, 2).join('')

/**
 * Project activity with filters.
 * - The heading names the list, and the filters are a named group with one always on.
 * - People get initials. The risk system gets an icon, because it is not a person.
 * - Every "More" and "Reply" button says which activity it belongs to.
 */
export function ActivityPanel({ activities, onReply, onMore }: ActivityPanelProps) {
  const headingId = useId()
  const [kind, setKind] = useState<Kind | 'all'>('all')
  const shown = activities.filter((activity) => kind === 'all' || activity.kind === kind)

  return (
    <section aria-labelledby={headingId} style={{ display: 'grid', gap: 'var(--ads-spacing-16)', inlineSize: 'min(100%, 40rem)' }}>
      <h2 id={headingId} className="ads-type-label-md" style={{ margin: 0, color: 'var(--ads-color-text-strong-950)' }}>Activity</h2>

      <div role="group" aria-label="Filter activity" style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--ads-spacing-10)', marginBlockEnd: 'var(--ads-spacing-16)' }}>
        {filters.map(({ kind: option, label, icon }) => (
          <ActivityFeedFilter key={option} aria-pressed={kind === option} onClick={() => setKind(option)} leadingIcon={icon && <Icon name={icon} />}>
            {label}
          </ActivityFeedFilter>
        ))}
      </div>

      {shown.length === 0 && (
        <p className="ads-type-paragraph-sm" style={{ margin: 0, color: 'var(--ads-color-text-sub-600)' }}>Nothing here yet. New activity shows up as it happens.</p>
      )}

      {shown.length > 0 && <ActivityFeed aria-labelledby={headingId}>
        {shown.map(({ id, who, action, target, time, dateTime, files, comment, results, kind: type }) => (
          <ActivityFeedItem
            key={id}
            {...(type === 'risk' ? { icon: <Icon name="error-warning-line" />, status: 'error' } : { avatar: initials(who) })}
            title={<><strong>{who}</strong> {action}{target && <> <strong>{target}</strong></>}</>}
            time={time}
            dateTime={dateTime}
            actions={<CompactButton size="medium" fullRadius icon={<Icon name="more-2-line" />} aria-label={`More for ${who} ${action} ${target ?? ''}`.trim()} onClick={() => onMore(id)} />}
          >
            {files?.map(({ name, size, href }) => <ActivityFeedFile key={name} sublabel={size} href={href}>{name}</ActivityFeedFile>)}
            {comment && (
              <ActivityFeedComment actions={<LinkButton underline="interaction" aria-describedby={`${headingId}-${id}`} onClick={() => onReply(id)}>Reply</LinkButton>}>
                <span id={`${headingId}-${id}`}>{comment}</span>
              </ActivityFeedComment>
            )}
            {results?.map(({ text, status }) => <ActivityFeedStatus key={text} status={status}>{text}</ActivityFeedStatus>)}
          </ActivityFeedItem>
        ))}
      </ActivityFeed>}
    </section>
  )
}
