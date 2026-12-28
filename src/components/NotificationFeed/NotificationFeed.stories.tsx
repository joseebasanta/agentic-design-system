import { StrictMode, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, screen, waitFor, within } from 'storybook/test'
import {
  AdsProvider, Avatar, Badge, Button, CompactButton, Icon, KeyIcon, LinkButton, NotificationFeed, NotificationFeedFile, NotificationFeedFooter,
  NotificationFeedHeader, NotificationFeedItem, NotificationFeedList, NotificationFeedMessage, NotificationFeedTab, NotificationFeedTabs,
} from '@joseebasanta/agentic-design-system'
import type { AdsLinkProps, NotificationFeedProps } from '@joseebasanta/agentic-design-system'
import {
  getNotificationFeedFileIssues, getNotificationFeedFooterIssues, getNotificationFeedHeaderIssues, getNotificationFeedIssues,
  getNotificationFeedItemIssues, getNotificationFeedMessageIssues, getNotificationFeedNameIssues, getNotificationFeedTabIssues,
  getNotificationFeedTabsIssues, getNotificationFeedTabValueIssues,
} from './NotificationFeed.contract'
import { notificationFeedDefaults } from './NotificationFeed.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { companies, latest, notifications, person } from './NotificationFeed.fixtures'
import { LatestNotifications, NotificationCenter } from './examples'
import './NotificationFeed.stories.css'

const defaultTables = argTableFromDefaults(notificationFeedDefaults)

const meta = {
  title: 'Components/NotificationFeed/NotificationFeed',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-notificationfeed',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'feedback'],
  component: NotificationFeed,
  parameters: { layout: 'padded' },
  args: { inline: true, children: null },
  argTypes: {
    children: { control: false },
    inline: { control: false, table: defaultTables.inline },
    open: { control: false },
    onOpenChange: { control: false },
    anchor: { control: false },
    align: { control: false, options: ['start', 'end'], table: defaultTables.align },
    'aria-label': { control: 'text' },
    ref: { control: false },
  },
} satisfies Meta<typeof NotificationFeed>
export default meta
type Story = StoryObj<typeof meta>

const gallery = { layout: 'padded', controls: { disable: true } }
// A dialog covers the window, so its preview gets a frame of its own.
const framed = { ...gallery, docs: { story: { inline: false, height: '700px' } } }

const settings = (
  <NotificationFeedFooter>
    <LinkButton size="small" appearance="neutral" underline="interaction" href="#settings" leadingIcon={<Icon name="settings-2-line" size={16} />}>Manage notifications</LinkButton>
  </NotificationFeedFooter>
)

/** The parts together: a header, a list and a footer. Hover a row, or press the arrow keys. */
export const Playground: Story = {
  tags: ['!manifest'],
  render: ({ children: _children, open: _open, onOpenChange: _change, anchor: _anchor, align: _align, inline: _inline, ...args }: NotificationFeedProps) => (
    <NotificationFeed {...args} inline>
      <NotificationFeedHeader title="Notifications" actions={<LinkButton underline="interaction" onClick={() => {}}>Mark all as read</LinkButton>} />
      <NotificationFeedList>
        <NotificationFeedItem unread href="#presentation" media={<Avatar size={40} {...person(0)} />} time="8 min ago" description="Horizon Shift"
          title={<><strong>James Brown</strong> joined <strong>Final presentation</strong></>} />
        <NotificationFeedItem media={<Avatar size={40} {...person(1)} />} time="2 hours ago" description="Synergy HR"
          title={<><strong>Sophia Williams</strong> asks to edit <strong>synergy.fig</strong></>}>
          <Button size="x-small" appearance="neutral" visualStyle="stroke" onClick={() => {}}>Deny</Button>
          <Button size="x-small" onClick={() => {}}>Approve</Button>
        </NotificationFeedItem>
      </NotificationFeedList>
      {settings}
    </NotificationFeed>
  ),
}

const answer = fn()

function CenterDemo() {
  const [items, setItems] = useState(notifications)
  const change = (ids: string[], next: Partial<(typeof items)[number]>) => setItems((all) => all.map((item) => (ids.includes(item.id) ? { ...item, ...next } : item)))
  return (
    <div className="notification-feed-story-corner">
      <NotificationCenter items={items} onRead={(ids) => change(ids, { unread: false })} onArchive={(id) => change([id], { archived: true, unread: false })}
        onAnswer={(id, approved) => {
          answer(id, approved)
          change([id], { request: false, unread: false })
        }} />
    </div>
  )
}

const feed = () => screen.getByRole<HTMLDialogElement>('dialog', { name: 'Notifications' })
const inFeed = () => within(feed())
const rows = () => inFeed().getAllByRole('listitem')
/** Wait until it is in place. */
const opened = () => waitFor(async () => {
  await expect(feed()).toBeVisible()
  await expect(feed().getAnimations({ subtree: true })).toHaveLength(0)
})

/**
 * All notifications behind the bell in the top bar, with tabs, requests to answer and a menu in each row.
 * Copy `examples/NotificationCenter.tsx`: it is an example, not a package export.
 */
export const BehindABell: Story = {
  name: 'Behind a bell button',
  parameters: framed,
  render: () => <CenterDemo />,
  play: async ({ canvas, userEvent, step }) => {
    answer.mockClear()
    const bell = canvas.getByRole('button', { name: 'Notifications, 2 unread' })
    await step('It opens below the bell, and its title is read first', async () => {
      await userEvent.click(bell)
      await opened()
      await expect(feed()).toHaveFocus()
      const box = feed().getBoundingClientRect()
      await expect(box.top).toBeCloseTo(bell.getBoundingClientRect().bottom + 8, 0)
      // 16 px from the edge of the window, even when the bell is closer.
      await expect(box.right).toBeCloseTo(Math.min(bell.getBoundingClientRect().right, document.documentElement.clientWidth - 16), 0)
      await expect(box.width).toBe(540)
      await expect(box.height).toBeLessThanOrEqual(604)
    })
    await step('The arrow keys go from row to row', async () => {
      await userEvent.keyboard('{ArrowDown}')
      await expect(inFeed().getByRole('link', { name: 'Unread, James Brown joined Final presentation' })).toHaveFocus()
      await userEvent.keyboard('{ArrowDown}')
      await expect(inFeed().getByRole('link', { name: /Sophia Williams/ })).toHaveFocus()
      await userEvent.keyboard('{ArrowUp}{ArrowUp}')
      await expect(inFeed().getByRole('link', { name: /James Brown/ })).toHaveFocus()
    })
    await step('Answer a request without following the row', async () => {
      await userEvent.click(inFeed().getByRole('button', { name: 'Approve' }))
      await expect(answer).toHaveBeenLastCalledWith('request', true)
      await expect(inFeed().queryByRole('button', { name: 'Approve' })).toBeNull()
      await expect(feed()).toBeVisible()
    })
    await step('The tabs change the rows', async () => {
      const unread = inFeed().getByRole('tab', { name: /Unread/ })
      await userEvent.click(inFeed().getByRole('tab', { name: 'All' }))
      await userEvent.keyboard('{ArrowRight}')
      await expect(unread).toHaveFocus()
      await expect(unread).toHaveAttribute('aria-selected', 'true')
      await expect(rows()).toHaveLength(1)
      await expect(inFeed().getByRole('tabpanel', { name: /Unread/ })).toBeVisible()
    })
    await step('Nothing left to read', async () => {
      await userEvent.click(inFeed().getByRole('button', { name: 'Mark all as read' }))
      await expect(inFeed().getByRole('tabpanel')).toHaveTextContent("You're all caught up.")
      await expect(inFeed().queryByRole('button', { name: 'Mark all as read' })).toBeNull()
    })
    await step('Escape in a row menu closes only the menu', async () => {
      await userEvent.click(inFeed().getByRole('tab', { name: 'All' }))
      const more = inFeed().getByRole('button', { name: 'More about James Brown, 8 min ago' })
      await userEvent.click(more)
      // The menu button fades in first.
      await waitFor(() => expect(screen.getByRole('menu')).toBeVisible())
      await userEvent.keyboard('{ArrowDown}')
      await expect(screen.getByRole('menuitem', { name: 'Archive' })).toHaveFocus()
      await userEvent.keyboard('{Escape}')
      await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
      await expect(feed()).toBeVisible()
      await expect(more).toHaveFocus()
    })
    await step('Archive a row, and focus goes to the next one', async () => {
      await userEvent.click(inFeed().getByRole('button', { name: 'More about James Brown, 8 min ago' }))
      await userEvent.click(await screen.findByRole('menuitem', { name: 'Archive' }))
      await expect(rows()).toHaveLength(3)
      await waitFor(() => expect(inFeed().getByRole('link', { name: /Sophia Williams/ })).toHaveFocus())
    })
    await step('Escape closes it, and focus goes back to the bell', async () => {
      await userEvent.keyboard('{Escape}')
      await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
      await expect(bell).toHaveFocus()
      await expect(bell).toHaveAccessibleName('Notifications')
    })
  },
}

/**
 * The newest three in a dashboard, from systems instead of people, with a link to all of them.
 * Copy `examples/LatestNotifications.tsx`: it is an example, not a package export.
 */
export const InThePage: Story = {
  name: 'In a dashboard',
  parameters: gallery,
  render: () => <LatestNotifications items={latest} />,
  play: async ({ canvas }) => {
    const region = canvas.getByRole('region', { name: 'Latest notifications' })
    await expect(within(region).getAllByRole('listitem')).toHaveLength(3)
    await expect(within(region).getByRole('link', { name: 'Unread, New lead' })).toHaveAttribute('href', '#lead')
    await expect(region.getBoundingClientRect().width).toBeLessThanOrEqual(420)
    await expect(canvas.getByRole('link', { name: 'See all notifications' })).toBeVisible()
    await expect(canvas.queryByRole('tabpanel')).toBeNull()
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

const more = (name: string) => <CompactButton icon={<Icon name="more-2-line" />} aria-label={`More about ${name}`} onClick={() => {}} />
const deny = <Button key="deny" size="x-small" appearance="neutral" visualStyle="stroke" onClick={() => {}}>Deny</Button>
const approve = <Button key="approve" size="x-small" onClick={() => {}}>Approve</Button>
const count = <Badge size="small" color="red" visualStyle="filled" aria-label="2 unread">2</Badge>

/** The example in Figma, 4316:44106. */
function FigmaExample({ label, inert = false }: { label?: string; inert?: boolean }) {
  return (
    <NotificationFeed inline inert={inert} aria-label={label}>
      <NotificationFeedHeader title="Notifications" actions={<LinkButton underline="interaction" onClick={() => {}}>Mark all as read</LinkButton>} />
      <NotificationFeedTabs value="all" onValueChange={() => {}}
        actions={<CompactButton icon={<Icon name="filter-3-fill" />} fullRadius aria-label="Filter notifications" onClick={() => {}} />}>
        <NotificationFeedTab value="all">All</NotificationFeedTab>
        <NotificationFeedTab value="inbox" badge={count}>Inbox</NotificationFeedTab>
        <NotificationFeedTab value="following">Following</NotificationFeedTab>
        <NotificationFeedTab value="archived" dividerBefore>Archived</NotificationFeedTab>
      </NotificationFeedTabs>
      <NotificationFeedList>
        <NotificationFeedItem unread media={<Avatar size={40} {...person(0)} />} time="8 min ago" actions={more('James Brown')}
          description={companies.horizon.name} descriptionMedia={<img src={companies.horizon.logo} alt="" />}
          title={<><strong>James Brown</strong> joined <strong>Final Presentation</strong></>} />
        <NotificationFeedItem unread media={<Avatar size={40} {...person(1)} />} time="2 hours ago" actions={more('Sophia Williams')}
          description={companies.synergy.name} descriptionMedia={<img src={companies.synergy.logo} alt="" />}
          title={<><strong>Sophia Williams</strong> invites you to <strong>synergy.fig</strong></>}>{deny}{approve}</NotificationFeedItem>
        <NotificationFeedItem media={<Avatar size={40} {...person(2)} />} time="3 hours ago" actions={more('Arthur Taylor')}
          description={companies.apex.name} descriptionMedia={<img src={companies.apex.logo} alt="" />}
          title={<><strong>Arthur Taylor</strong> uploaded <strong>arthur.csv</strong></>}>
          <NotificationFeedFile sublabel="4 MB">arthur.csv</NotificationFeedFile>
        </NotificationFeedItem>
        <NotificationFeedItem media={<Avatar size={40} {...person(5)} />} time="2 days ago" actions={more('Laura Perez')}
          description={companies.solaris.name} descriptionMedia={<img src={companies.solaris.logo} alt="" />}
          title={<><strong>Laura Perez</strong> commented on your post</>}>
          <NotificationFeedMessage>Fantastic! Let&apos;s dive right in 🚀</NotificationFeedMessage>
        </NotificationFeedItem>
      </NotificationFeedList>
      {settings}
    </NotificationFeed>
  )
}

export const Matrix: Story = {
  name: 'Figma Matrix · example and blocks',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => (
    <div className="notification-feed-story-matrix">
      <FigmaExample />
      <div className="notification-feed-story-column">
        <LatestNotifications items={latest} />
        <NotificationFeed inline style={{ maxInlineSize: 420 }}>
          <NotificationFeedHeader title="Nothing new" actions={<CompactButton icon={<Icon name="settings-2-line" />} fullRadius aria-label="Settings" onClick={() => {}} />} />
          <NotificationFeedList emptyMessage="You're all caught up." />
          <NotificationFeedFooter fullWidth><Button size="x-small" appearance="neutral" visualStyle="stroke" onClick={() => {}}>Archive all</Button></NotificationFeedFooter>
        </NotificationFeed>
      </div>
    </div>
  ),
  play: async ({ canvas, step }) => {
    const panel = within(canvas.getByRole('region', { name: 'Notifications' }))
    const box = (element: Element) => element.getBoundingClientRect()
    const root = box(canvas.getByRole('region', { name: 'Notifications' }))
    await step('Figma sizes', async () => {
      await expect(root.width).toBe(540)
      await expect(root.height).toBeCloseTo(604, -1)
      await expect(box(panel.getByRole('heading', { level: 2 }).parentElement!).height).toBe(56)
      await expect(box(panel.getByRole('tablist').parentElement!).height).toBe(48)
      const items = panel.getAllByRole('listitem')
      await expect(items.map((item) => box(item).height)).toEqual([64, 112, 112, 112])
      await expect(box(items[1]!).top - box(items[0]!).bottom).toBe(12)
      await expect(box(items[0]!).left - root.left).toBe(8)
      await expect(box(panel.getByRole('button', { name: 'Approve' })).left - box(panel.getByRole('button', { name: 'Deny' })).right).toBeCloseTo(10, 1)
      // The tabs start where the title starts.
      const tab = panel.getByRole('tab', { name: 'All' })
      await expect(box(tab).left + 10 - root.left).toBe(20)
      await expect(box(panel.getByRole('tab', { name: 'Archived' })).left + 10 - root.left).toBeCloseTo(237, -1)
      await expect(box(panel.getByRole('button', { name: 'Filter notifications' })).right).toBe(root.right - 12)
    })
    await step('Names and roles', async () => {
      await expect(panel.getByRole('tablist')).toHaveAccessibleName('Notifications')
      await expect(panel.getByRole('tabpanel')).toHaveAccessibleName('All')
      await expect(panel.getByRole('tab', { name: 'Inbox 2 unread' })).toHaveAttribute('aria-controls', panel.getByRole('tabpanel').id)
      await expect(panel.getAllByText('Unread,')).toHaveLength(2)
      // The avatar repeats the name in the title.
      await expect(panel.queryByRole('img', { name: /James/ })).toBeNull()
    })
  },
}

export const ThemeSurfaces: Story = {
  name: 'Theme surfaces',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => (
    <div className="notification-feed-story-themes">
      {(['light', 'dark'] as const).map((mode) => (
        <div key={mode} data-color-scope="" data-color-mode={mode} data-color-brand="blue" data-color-neutral="slate" className="notification-feed-story-theme">
          <FigmaExample label={`Notifications, ${mode}`} />
        </div>
      ))}
    </div>
  ),
}

/** The same feed as "Behind a bell button", for pictures. */
export const BellForPictures: Story = {
  name: 'Bell for pictures',
  tags: ['test-only', '!manifest'],
  parameters: framed,
  render: () => <CenterDemo />,
}

const press = fn()
const follow = fn()

/** A row with a link, one with a button, one with only a menu and one to read. */
export const RowsAndClicks: Story = {
  name: 'Rows and clicks',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => (
    <NotificationFeed inline>
      <NotificationFeedHeader title="Notifications" />
      <NotificationFeedList>
        <NotificationFeedItem title="Link" time="Now" media={<KeyIcon icon={<Icon name="focus-2-line" />} />} href="#link" onClick={(event) => { event.preventDefault(); follow() }} actions={more('Link')}>
          <NotificationFeedFile sublabel="4 MB" onClick={() => press('file')}>report.csv</NotificationFeedFile>
          <NotificationFeedMessage>Part of the row</NotificationFeedMessage>
        </NotificationFeedItem>
        <NotificationFeedItem title="Button" time="Now" media={<KeyIcon icon={<Icon name="focus-2-line" />} />} onClick={() => press('row')} />
        <NotificationFeedItem title="Only text" time="Now" media={<KeyIcon icon={<Icon name="focus-2-line" />} />} />
        <NotificationFeedItem title="With a field" time="Now" media={<KeyIcon icon={<Icon name="focus-2-line" />} />}>
          <input aria-label="Answer" defaultValue="Hello" />
        </NotificationFeedItem>
      </NotificationFeedList>
    </NotificationFeed>
  ),
  play: async ({ canvas, userEvent, step }) => {
    press.mockClear()
    follow.mockClear()
    /** What a pointer would hit in the middle of the element. */
    const hit = (element: Element) => {
      const { left, top, width, height } = element.getBoundingClientRect()
      return document.elementFromPoint(left + width / 2, top + height / 2)!
    }
    const [first, second, third] = canvas.getAllByRole('listitem') as [HTMLElement, HTMLElement, HTMLElement]
    await step('The whole row is the link, but not the controls in it', async () => {
      await expect(hit(canvas.getByText('Part of the row'))).toBe(canvas.getByRole('link', { name: 'Link' }))
      await userEvent.click(hit(canvas.getByText('Part of the row')))
      await expect(follow).toHaveBeenCalledTimes(1)
      const file = canvas.getByRole('button', { name: 'report.csv (4 MB)' })
      await expect(file.contains(hit(file))).toBe(true)
      await userEvent.click(file)
      await expect(press).toHaveBeenLastCalledWith('file')
      await expect(canvas.getByRole('button', { name: 'More about Link' }).contains(hit(canvas.getByRole('button', { name: 'More about Link' })))).toBe(true)
      await userEvent.click(hit(second))
      await expect(press).toHaveBeenLastCalledWith('row')
      await expect(follow).toHaveBeenCalledTimes(1)
    })
    await step('The arrows also reach a row that goes nowhere, and stop at the ends', async () => {
      await expect(canvas.getByRole('button', { name: 'Button' })).toHaveFocus()
      await userEvent.keyboard('{ArrowDown}')
      await expect(third).toHaveFocus()
      await userEvent.keyboard('{ArrowUp}{ArrowUp}{ArrowUp}')
      await expect(canvas.getByRole('link', { name: 'Link' })).toHaveFocus()
      await expect(first).toContainElement(document.activeElement as HTMLElement)
    })
    await step('The keyboard also shows the menu button', async () => {
      const actions = canvas.getByRole('button', { name: 'More about Link' }).parentElement!
      await waitFor(() => expect(getComputedStyle(actions).opacity).toBe('1'))
    })
    await step('A field keeps its arrow keys', async () => {
      const field = canvas.getByRole('textbox', { name: 'Answer' })
      await userEvent.click(field)
      await userEvent.keyboard('{ArrowUp}')
      await expect(field).toHaveFocus()
    })
  },
}

const closing = fn()

/** A long list in a low window: only the rows scroll, and a phone never scrolls sideways. */
export const LongListOnAPhone: Story = {
  name: 'Long list on a phone',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => (
    <div className="notification-feed-story-phone">
      <NotificationFeed inline style={{ maxBlockSize: 360 }}>
        <NotificationFeedHeader title="Notifications" actions={<LinkButton underline="interaction" onClick={() => {}}>Mark all as read</LinkButton>} />
        <NotificationFeedTabs value="archived" onValueChange={() => {}}
          actions={<CompactButton icon={<Icon name="filter-3-fill" />} fullRadius aria-label="Filter notifications" onClick={() => {}} />}>
          <NotificationFeedTab value="all">All</NotificationFeedTab>
          <NotificationFeedTab value="inbox" badge={count}>Inbox</NotificationFeedTab>
          <NotificationFeedTab value="following">Following</NotificationFeedTab>
          <NotificationFeedTab value="archived" dividerBefore>Archived</NotificationFeedTab>
        </NotificationFeedTabs>
        <NotificationFeedList>
          {[0, 1, 2, 3].map((index) => (
            <NotificationFeedItem key={index} media={<Avatar size={40} {...person(index)} />} time="2 hours ago"
              description="Department of Environmental Research and Sustainability" descriptionMedia={<img src={companies.apex.logo} alt="" />}
              title={<><strong>{person(index).name}</strong> invites you to <strong>a_file_with_a_very_long_name_that_nobody_can_break.fig</strong></>}>{deny}{approve}</NotificationFeedItem>
          ))}
        </NotificationFeedList>
        {settings}
      </NotificationFeed>
    </div>
  ),
  play: async ({ canvas, step }) => {
    const list = canvas.getByRole('tabpanel')
    await step('Only the rows scroll, also with the keyboard', async () => {
      await waitFor(() => expect(list).toHaveAttribute('tabindex', '0'))
      await expect(list.scrollHeight).toBeGreaterThan(list.clientHeight)
      await expect(list.scrollWidth).toBe(list.clientWidth)
      await expect(canvas.getByRole('region', { name: 'Notifications' }).getBoundingClientRect().height).toBeLessThanOrEqual(360)
    })
    await step('The tab that is on is in view', async () => {
      const tabs = canvas.getByRole('tablist').getBoundingClientRect()
      const tab = canvas.getByRole('tab', { name: 'Archived' }).getBoundingClientRect()
      await expect(tab.right).toBeLessThanOrEqual(tabs.right + 1)
      await expect(tab.left).toBeGreaterThanOrEqual(tabs.left)
    })
  },
}

function StayOpenDemo() {
  const [open, setOpen] = useState(false)
  return (
    <StrictMode>
      <Button size="small" onClick={() => setOpen(true)}>Open</Button>
      <NotificationFeed open={open} onOpenChange={(next) => { closing(next); setOpen(next) }}>
        <NotificationFeedHeader title="Notifications" />
        <NotificationFeedList>
          <NotificationFeedItem title="Campaign milestone" time="Now" media={<KeyIcon icon={<Icon name="focus-2-line" />} />} href="#campaign" />
        </NotificationFeedList>
      </NotificationFeed>
    </StrictMode>
  )
}

export const WithoutAButton: Story = {
  name: 'Without an anchor',
  tags: ['test-only', '!manifest'],
  parameters: framed,
  render: () => <StayOpenDemo />,
  play: async ({ canvas, userEvent }) => {
    closing.mockClear()
    await userEvent.click(canvas.getByRole('button', { name: 'Open' }))
    await opened()
    const box = feed().getBoundingClientRect()
    await expect(Math.abs(box.left + box.width / 2 - document.documentElement.clientWidth / 2)).toBeLessThanOrEqual(1)
    // A click outside lands on the overlay, which is the dialog itself.
    await userEvent.click(feed())
    await expect(closing).toHaveBeenLastCalledWith(false)
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  },
}

const RouterLink = ({ children, ...props }: AdsLinkProps) => <a data-router {...props}>{children}</a>

export const RouterAndMirror: Story = {
  name: 'Router link, right to left',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => (
    <AdsProvider linkComponent={RouterLink}>
      <div dir="rtl"><FigmaExample inert /></div>
      <NotificationFeed inline aria-label="Router"><NotificationFeedList>
        <NotificationFeedItem title="Campaign milestone" time="Now" media={<KeyIcon icon={<Icon name="focus-2-line" />} />} href="/campaign" />
      </NotificationFeedList></NotificationFeed>
    </AdsProvider>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Campaign milestone' })).toHaveAttribute('data-router')
  },
}

export const Contract: Story = {
  name: 'Usage warnings',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <p>Checks the messages for wrong use.</p>,
  play: async () => {
    const some = (issues: string[], text: RegExp) => expect(issues.join(' ')).toMatch(text)
    await some(getNotificationFeedIssues({}), /needs open and onOpenChange/)
    await some(getNotificationFeedIssues({ open: true }), /needs onOpenChange/)
    await some(getNotificationFeedIssues({ inline: true, open: true }), /ignored because inline/)
    await some(getNotificationFeedIssues({ inline: true, align: 'left' }), /align="left"/)
    await expect(getNotificationFeedIssues({ inline: true })).toEqual([])
    await expect(getNotificationFeedIssues({ open: false, onOpenChange: () => {} })).toEqual([])
    await some(getNotificationFeedNameIssues({ named: false }), /needs a name/)
    await some(getNotificationFeedHeaderIssues({}, false), /needs a title.*must be inside NotificationFeed/)
    await some(getNotificationFeedTabsIssues({}, false), /needs value.*needs onValueChange.*must be inside/)
    await some(getNotificationFeedTabValueIssues('x', ['a', 'a']), /matches no tab.*same value/)
    await expect(getNotificationFeedTabValueIssues('a', ['a', 'b'])).toEqual([])
    await some(getNotificationFeedTabIssues({}, false), /text label.*needs a value.*NotificationFeedTabs/)
    await some(getNotificationFeedItemIssues({ dateTime: 'yesterday', descriptionMedia: 'x' }, false), /needs a title.*needs a time.*not a date.*needs media.*descriptionMedia is ignored.*NotificationFeedList/)
    await some(getNotificationFeedFileIssues({}), /file name/)
    await some(getNotificationFeedMessageIssues({}), /text people wrote/)
    await some(getNotificationFeedFooterIssues({ fullWidth: true, navigateLabel: 'Use the arrows' }, false), /needs a Button.*needs \{keys\}.*must be inside/)
    await expect(getNotificationFeedFooterIssues({ navigateLabel: '' }, true)).toEqual([])
  },
}
