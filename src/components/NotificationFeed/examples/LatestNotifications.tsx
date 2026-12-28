import {
  Icon, KeyIcon, LinkButton, NotificationFeed, NotificationFeedFooter, NotificationFeedHeader, NotificationFeedItem, NotificationFeedList,
} from '@joseebasanta/agentic-design-system'
import type { IconName, KeyIconColor } from '@joseebasanta/agentic-design-system'

export type LatestNotificationsProps = {
  /** The newest three or four. The rest are on a page of their own. */
  items: { id: string; title: string; description: string; time: string; dateTime: string; icon: IconName; color: KeyIconColor; href: string; unread?: boolean }[]
}

/**
 * The newest notifications in a dashboard, with a link to all of them.
 * - They come from systems, not people, so each kind has an icon and always the same color.
 * - There are no tabs and no menus: it is a short list to read.
 */
export function LatestNotifications({ items }: LatestNotificationsProps) {
  return (
    <NotificationFeed inline style={{ maxInlineSize: 420 }}>
      <NotificationFeedHeader title="Latest notifications" />
      <NotificationFeedList>
        {items.map(({ id, icon, color, ...item }) => (
          <NotificationFeedItem key={id} {...item} media={<KeyIcon icon={<Icon name={icon} />} color={color} />} />
        ))}
      </NotificationFeedList>
      <NotificationFeedFooter fullWidth>
        <LinkButton appearance="neutral" underline="interaction" href="#notifications">See all notifications</LinkButton>
      </NotificationFeedFooter>
    </NotificationFeed>
  )
}
