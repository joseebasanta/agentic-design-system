import { useRef, useState } from 'react'
import type { ReactNode } from 'react'
import {
  Avatar, Badge, Button, CompactButton, Dropdown, DropdownItem, Icon, IconButton, LinkButton, NotificationFeed, NotificationFeedFile,
  NotificationFeedFooter, NotificationFeedHeader, NotificationFeedItem, NotificationFeedList, NotificationFeedMessage, NotificationFeedTab,
  NotificationFeedTabs,
} from '@joseebasanta/agentic-design-system'
import type { AvatarColor } from '@joseebasanta/agentic-design-system'

export type NotificationItem = {
  id: string
  person: { name: string; src?: string; color?: AvatarColor }
  title: ReactNode
  time: string
  dateTime: string
  company: { name: string; logo: string }
  href: string
  unread?: boolean
  archived?: boolean
  /** Somebody waits for an answer. */
  request?: boolean
  file?: { name: string; size: string; href: string }
  message?: string
}

export type NotificationCenterProps = {
  items: NotificationItem[]
  onRead: (ids: string[]) => void
  onArchive: (id: string) => void
  onAnswer: (id: string, approved: boolean) => void
}

const emptyMessages: Record<string, string> = {
  all: 'No notifications yet.',
  unread: "You're all caught up.",
  archived: 'Nothing archived.',
}

/**
 * All notifications behind the bell in the top bar.
 * - The bell says the count in words, and the red dot repeats it.
 * - A row goes to what it is about, and is read from then on. Answering a request also reads it.
 * - "Mark all as read" is only there when something is unread.
 */
export function NotificationCenter({ items, onRead, onArchive, onAnswer }: NotificationCenterProps) {
  const bell = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState('all')
  const current = items.filter((item) => !item.archived)
  const unread = current.filter((item) => item.unread)
  const shown = tab === 'archived' ? items.filter((item) => item.archived) : tab === 'unread' ? unread : current

  return (
    <>
      <span style={{ position: 'relative', display: 'inline-flex' }}>
        <IconButton ref={bell} icon={<Icon name="notification-3-line" size={20} />} appearance="neutral" visualStyle="stroke" size="small"
          aria-label={unread.length > 0 ? `Notifications, ${unread.length} unread` : 'Notifications'}
          aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)} />
        {unread.length > 0 && <span aria-hidden="true" style={{
          position: 'absolute', insetBlockStart: 'var(--ads-spacing-6)', insetInlineEnd: 'var(--ads-spacing-6)', inlineSize: 6, blockSize: 6,
          borderRadius: 'var(--ads-radius-full)', background: 'var(--ads-color-state-error-base)', pointerEvents: 'none',
        }} />}
      </span>

      <NotificationFeed anchor={bell} open={open} onOpenChange={setOpen}>
        <NotificationFeedHeader title="Notifications" actions={unread.length > 0 && (
          <LinkButton underline="interaction" onClick={() => onRead(unread.map((item) => item.id))}>Mark all as read</LinkButton>
        )} />
        <NotificationFeedTabs value={tab} onValueChange={setTab}>
          <NotificationFeedTab value="all">All</NotificationFeedTab>
          <NotificationFeedTab value="unread" badge={unread.length > 0 && (
            <Badge size="small" color="red" visualStyle="filled">{unread.length}</Badge>
          )}>Unread</NotificationFeedTab>
          <NotificationFeedTab value="archived" dividerBefore>Archived</NotificationFeedTab>
        </NotificationFeedTabs>
        <NotificationFeedList emptyMessage={emptyMessages[tab]}>
          {shown.map((item) => (
            <NotificationFeedItem key={item.id} unread={item.unread} title={item.title} time={item.time} dateTime={item.dateTime}
              media={<Avatar size={40} {...item.person} />}
              description={item.company.name} descriptionMedia={<img src={item.company.logo} alt="" />}
              href={item.href} onClick={() => onRead([item.id])}
              actions={!item.archived && <RowMenu item={item} onRead={onRead} onArchive={onArchive} />}>
              {item.request && [
                <Button key="deny" size="x-small" appearance="neutral" visualStyle="stroke" onClick={() => onAnswer(item.id, false)}>Deny</Button>,
                <Button key="approve" size="x-small" onClick={() => onAnswer(item.id, true)}>Approve</Button>,
              ]}
              {item.file && <NotificationFeedFile href={item.file.href} sublabel={item.file.size}>{item.file.name}</NotificationFeedFile>}
              {item.message && <NotificationFeedMessage>{item.message}</NotificationFeedMessage>}
            </NotificationFeedItem>
          ))}
        </NotificationFeedList>
        <NotificationFeedFooter>
          <LinkButton size="small" appearance="neutral" underline="interaction" href="#settings" leadingIcon={<Icon name="settings-2-line" size={16} />}>
            Manage notifications
          </LinkButton>
        </NotificationFeedFooter>
      </NotificationFeed>
    </>
  )
}

function RowMenu({ item, onRead, onArchive }: { item: NotificationItem } & Pick<NotificationCenterProps, 'onRead' | 'onArchive'>) {
  const button = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  return (
    <>
      <CompactButton ref={button} icon={<Icon name="more-2-line" />} aria-label={`More about ${item.person.name}, ${item.time}`}
        aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)} />
      <Dropdown anchor={button} open={open} onOpenChange={setOpen} align="end">
        {item.unread && <DropdownItem leadingIcon={<Icon name="check-line" />} onClick={() => onRead([item.id])}>Mark as read</DropdownItem>}
        <DropdownItem leadingIcon={<Icon name="archive-line" />} onClick={() => onArchive(item.id)}>Archive</DropdownItem>
      </Dropdown>
    </>
  )
}
