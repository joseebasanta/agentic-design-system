import { ActivityFeed, ActivityFeedFile, ActivityFeedItem, ActivityFeedStatus, Icon } from '@joseebasanta/agentic-design-system'
import type { ActivityFeedItemStatus, ActivityFeedStatusValue, IconName } from '@joseebasanta/agentic-design-system'

export type AgentStep = {
  id: string
  icon: IconName
  /** Only for steps that need attention. */
  tone?: ActivityFeedItemStatus
  /** What the agent did: "Read". */
  action: string
  /** What it did it to: "3 contracts". */
  target: string
  time: string
  dateTime: string
  result?: { text: string; status: ActivityFeedStatusValue }
  file?: { name: string; size: string; href: string }
}

export type AgentRunProps = {
  /** Oldest first, so the run reads from top to bottom. */
  steps: AgentStep[]
}

/**
 * What an agent did, step by step.
 * - Oldest first, unlike a feed of news. New steps are added at the end.
 * - aria-live="polite" makes screen readers read each new step when it is added.
 */
export function AgentRun({ steps }: AgentRunProps) {
  return (
    <ActivityFeed aria-label="Steps of this run" aria-live="polite" style={{ inlineSize: 'min(100%, 40rem)' }}>
      {steps.map(({ id, icon, tone, action, target, time, dateTime, result, file }) => (
        <ActivityFeedItem key={id} icon={<Icon name={icon} />} status={tone} title={<>{action} <strong>{target}</strong></>} time={time} dateTime={dateTime}>
          {file && <ActivityFeedFile sublabel={file.size} href={file.href}>{file.name}</ActivityFeedFile>}
          {result && <ActivityFeedStatus status={result.status}>{result.text}</ActivityFeedStatus>}
        </ActivityFeedItem>
      ))}
    </ActivityFeed>
  )
}
