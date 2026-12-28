import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { Badge, Icon, StatusBadge } from '@joseebasanta/agentic-design-system'
import type { BadgeProps } from '@joseebasanta/agentic-design-system'
import { badgeDefaults } from './Badge.defaults'
import {
  badgeColors, badgeSizes, badgeVisualStyles, getBadgeIssues, getStatusBadgeIssues, isCount, statusBadgeStatuses,
  statusBadgeVisualStyles,
} from './Badge.contract'
import { people } from '../Avatar/Avatar.fixtures'
import { argTableFromDefaults } from '../../storybook/argTable'
import { InboxNavigation, TopContributors } from './examples'
import './Badge.stories.css'

const defaultTables = argTableFromDefaults(badgeDefaults)
const icon = <Icon name="flashlight-fill" />
const iconControl = { control: 'inline-radio', options: ['none', 'icon'], mapping: { none: undefined, icon } } as const

const meta = {
  title: 'Components/Badge/Badge',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-badge',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'feedback'],
  component: Badge,
  parameters: { layout: 'padded' },
  args: {
    children: 'New',
    color: 'blue',
    visualStyle: badgeDefaults.visualStyle,
    size: badgeDefaults.size,
    dot: badgeDefaults.dot,
    disabled: badgeDefaults.disabled,
  },
  argTypes: {
    children: { control: 'text' },
    color: { control: 'select', options: badgeColors, table: defaultTables.color },
    visualStyle: { control: 'inline-radio', options: badgeVisualStyles, table: defaultTables.visualStyle },
    size: { control: 'inline-radio', options: badgeSizes, table: defaultTables.size },
    dot: { control: 'boolean', table: defaultTables.dot },
    leadingIcon: iconControl,
    trailingIcon: iconControl,
    disabled: { control: 'boolean', table: defaultTables.disabled },
    'aria-label': { control: 'text' },
  },
} satisfies Meta<BadgeProps>
export default meta
type Story = StoryObj<BadgeProps>
type Context = StoryContext<BadgeProps>

/** Try every prop. Type a number such as 4 or 99+ to see the round shape. */
export const Playground: Story = {
  tags: ['!manifest'],
  play: async ({ canvas }: Context) => {
    await expect(canvas.getByText('New')).toBeVisible()
  },
}

const gallery = { layout: 'padded', controls: { disable: true } }

/**
 * A number in a round, filled badge inside the link it counts for. Set `aria-label`, because "4"
 * alone says nothing. Full code: `examples/InboxNavigation.tsx`.
 */
export const CountUnread: Story = {
  name: 'Count unread messages',
  parameters: gallery,
  render: () => <div className="badge-story-panel"><InboxNavigation items={[
    { label: 'Messages', href: '#messages', icon: 'message-2-line', unread: 4 },
    { label: 'Notifications', href: '#notifications', icon: 'notification-3-line', unread: 128 },
    { label: 'Agents', href: '#agents', icon: 'robot-2-line', isNew: true },
    { label: 'Archive', href: '#archive', icon: 'archive-line' },
  ]} /></div>,
  play: async ({ canvas }: Context) => {
    await expect(canvas.getByRole('link', { name: 'Messages 4 unread' })).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'Notifications 128 unread' })).toHaveTextContent('99+')
    await expect(canvas.getByRole('link', { name: 'Agents New' })).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'Archive' })).toBeVisible()
  },
}

/**
 * An arrow shows if a number went up or down, so people do not need the color. `aria-label` says
 * it in words. Full code: `examples/TopContributors.tsx`.
 */
export const NumberWithTrend: Story = {
  name: 'Show if a number went up or down',
  parameters: gallery,
  render: () => <div className="badge-story-panel"><TopContributors people={[
    { ...people[0], role: 'Marketing manager', votes: 26, trend: 'up' },
    { ...people[1], role: 'HR assistant', votes: 17, trend: 'up' },
    { ...people[2], role: 'CEO', votes: 11, trend: 'same' },
    { ...people[3], role: 'Front-end developer', votes: 4, trend: 'down' },
  ]} /></div>,
  play: async ({ canvas }: Context) => {
    await expect(canvas.getByText('26 votes, more than last week')).toBeInTheDocument()
    await expect(canvas.getByText('4 votes, fewer than last week')).toBeInTheDocument()
  },
}

/** Colors tell categories apart. Use the same color for the same word everywhere. */
export const Categories: Story = {
  name: 'Tell categories apart',
  parameters: gallery,
  render: () => <div className="badge-story-row">
    <Badge color="purple">Design</Badge>
    <Badge color="sky">Engineering</Badge>
    <Badge color="pink">Marketing</Badge>
    <Badge color="teal">Research</Badge>
  </div>,
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

const kinds = (props: Partial<Pick<BadgeProps, 'color' | 'visualStyle' | 'size' | 'disabled'>>) => <>
  <Badge {...props}>Badge</Badge>
  <Badge {...props} dot>Badge</Badge>
  <Badge {...props} leadingIcon={icon}>Badge</Badge>
  <Badge {...props} trailingIcon={icon}>Badge</Badge>
  <Badge {...props}>{2}</Badge>
</>

/** Every Figma color, style and type at 20 px. */
export const ColorMatrix: Story = {
  name: 'Figma Matrix · colors and styles',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="badge-story-matrix">
    {/* Two styles per row, so the picture fits in the window of the visual test. */}
    {[badgeVisualStyles.slice(0, 2), badgeVisualStyles.slice(2)].flatMap((styles) => badgeColors.map((color) => <div key={color + styles[0]}>
      {styles.map((visualStyle) => <div key={visualStyle} className="badge-story-row">{kinds({ color, visualStyle })}</div>)}
    </div>))}
  </div>,
  play: async ({ canvasElement }: Context) => {
    const style = (color: string, visualStyle: string) =>
      getComputedStyle(canvasElement.querySelector(`.ads-badge--${color}.ads-badge--${visualStyle}`)!)
    // Each color and style looks different.
    for (const visualStyle of ['filled', 'light', 'lighter']) {
      await expect(new Set(badgeColors.map((color) => style(color, visualStyle).backgroundColor)).size).toBe(badgeColors.length)
    }
    await expect(new Set(badgeColors.map((color) => style(color, 'stroke').boxShadow)).size).toBe(badgeColors.length)
  },
}

/** Both sizes, and the disabled look. Disabled text has low contrast on purpose, so the group is `aria-disabled`. */
export const SizeMatrix: Story = {
  name: 'Figma Matrix · sizes and disabled',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="badge-story-matrix">
    {badgeSizes.map((size) => <div key={size} data-testid={size}>{kinds({ size, visualStyle: 'filled', color: 'blue' })}</div>)}
    {badgeSizes.map((size) => <div key={size} role="group" aria-disabled="true" aria-label={`Disabled ${size}`}>{kinds({ size, disabled: true, visualStyle: 'filled', color: 'blue' })}</div>)}
  </div>,
  play: async ({ canvas }: Context) => {
    // Figma: [height, space before the first part, space after the last part, gap] for each type.
    const figma = {
      medium: [[20, 8, 8, 0], [20, 2, 8, 0], [20, 4, 8, 2], [20, 8, 4, 2]],
      small: [[16, 8, 8, 0], [16, 0, 8, 0], [16, 4, 8, 2], [16, 8, 4, 2]],
    }
    for (const row of [canvas.getByTestId('medium'), canvas.getByTestId('small'), ...canvas.getAllByRole('group')]) {
      const size = row.dataset.testid ?? row.getAttribute('aria-label')!.split(' ')[1]
      const badges = [...row.querySelectorAll('.ads-badge')]
      const measured = badges.slice(0, 4).map((badge) => {
        const [box, ...parts] = [badge, ...badge.children].map((node) => node.getBoundingClientRect())
        const gap = parts.length > 1 ? parts[1].left - parts[0].right : 0
        return [box.height, parts[0].left - box.left, box.right - parts.at(-1)!.right, gap].map(Math.round)
      })
      await expect(measured).toEqual(figma[size as 'medium' | 'small'])
      const count = badges[4].getBoundingClientRect()
      await expect([count.width, count.height]).toEqual(size === 'medium' ? [20, 20] : [16, 16])
    }
  },
}

/** Every status, with an icon and a dot, in both styles. */
export const StatusMatrix: Story = {
  name: 'Figma Matrix · status badge',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="badge-story-matrix">
    {statusBadgeStatuses.map((status) => <div key={status}>
      {statusBadgeVisualStyles.map((visualStyle) => [false, true].map((dot) =>
        <StatusBadge key={`${visualStyle}-${dot}`} status={status} visualStyle={visualStyle} dot={dot}>Badge</StatusBadge>))}
    </div>)}
  </div>,
  play: async ({ canvasElement }: Context) => {
    for (const badge of canvasElement.querySelectorAll('.ads-status-badge')) {
      const [box, mark, text] = [badge, ...badge.children].map((node) => node.getBoundingClientRect())
      const dot = badge.classList.contains('ads-status-badge--with-dot')
      await expect([box.height, mark.left - box.left, mark.width, text.left - mark.right, box.right - text.right].map(Math.round))
        .toEqual([24, 4, 16, dot ? 2 : 4, 8])
    }
  },
}

/** Contrast is checked on every color in both modes and both grays. */
export const ThemeSurfaces: Story = {
  name: 'Theme · light and dark',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <>
    {(['light', 'dark'] as const).flatMap((mode) => (['gray', 'slate'] as const).map((neutral) =>
      <div key={mode + neutral} className="badge-story-surface" data-color-scope="" data-color-mode={mode} data-color-neutral={neutral}>
        <div className="badge-story-matrix">
          {badgeVisualStyles.map((visualStyle) => <div key={visualStyle}>
            {badgeColors.map((color) => <Badge key={color} color={color} visualStyle={visualStyle} dot>{color}</Badge>)}
          </div>)}
          {statusBadgeVisualStyles.map((visualStyle) => <div key={visualStyle}>
            {statusBadgeStatuses.map((status) => <StatusBadge key={status} status={status} visualStyle={visualStyle}>{status}</StatusBadge>)}
          </div>)}
        </div>
      </div>))}
  </>,
}

export const Counts: Story = {
  name: 'Test · numbers',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="badge-story-row">
    <Badge>{4}</Badge><Badge>12</Badge><Badge>{99}+</Badge><Badge size="small">128</Badge>
    <Badge>2026</Badge><Badge>+4</Badge><Badge dot>7</Badge>
  </div>,
  play: async ({ canvasElement, step }: Context) => {
    const round = [...canvasElement.querySelectorAll('.ads-badge--count')].map((node) => node.textContent)
    await expect(round).toEqual(['4', '12', '99+', '128'])
    await step('A round badge is never narrower than it is high', async () => {
      for (const node of canvasElement.querySelectorAll('.ads-badge--count')) {
        const { width, height } = node.getBoundingClientRect()
        await expect(width).toBeGreaterThanOrEqual(height)
      }
    })
    await expect([isCount(<b>4</b>), isCount(''), isCount(null)]).toEqual([false, false, false])
  },
}

export const LongText: Story = {
  name: 'Test · long text',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="badge-story-narrow">
    <Badge leadingIcon={icon}>Waiting for a second person</Badge>
    <StatusBadge status="pending">Waiting for a second person</StatusBadge>
  </div>,
  play: async ({ canvasElement }: Context) => {
    for (const text of canvasElement.querySelectorAll('.ads-badge__text, .ads-status-badge__text')) {
      const badge = text.parentElement!.getBoundingClientRect()
      await expect(badge.width).toBeLessThanOrEqual(96)
      await expect(text.getBoundingClientRect().right).toBeLessThanOrEqual(badge.right)
      await expect(text.scrollWidth).toBeGreaterThan(text.clientWidth)
    }
  },
}

export const InsideAButton: Story = {
  name: 'Test · inside a button',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="badge-story-row">
    <button type="button">Filters <Badge aria-label="3 active">{3}</Badge></button>
  </div>,
  play: async ({ canvas }: Context) => {
    await expect(canvas.getByRole('button', { name: 'Filters 3 active' })).toBeVisible()
  },
}

export const UnsupportedProps: Story = {
  name: 'Test · unsupported props',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => {
    const badge = { color: 'success', visualStyle: 'ghost', size: 'large' } as unknown as Pick<BadgeProps, 'color'>
    const status = { status: 'completed', color: 'red', icon: 'x' } as unknown as { status: 'success' }
    return <div className="badge-story-row"><Badge {...badge}>Badge</Badge><StatusBadge {...status}>Done</StatusBadge></div>
  },
  play: async ({ canvas, canvasElement }: Context) => {
    await expect(canvas.getByText('Badge').parentElement).toHaveClass('ads-badge--gray', 'ads-badge--lighter', 'ads-badge--medium')
    await expect(canvas.getByText('Done').parentElement).toHaveClass('ads-status-badge--information')
    await expect(canvasElement.querySelector('[color], [icon]')).toBeNull()
    await expect(getBadgeIssues({ children: 'New', color: 'blue', dot: true })).toEqual([])
    await expect(getBadgeIssues({ children: ' ', color: 'success', dot: true, leadingIcon: icon, onClick: fn() })).toHaveLength(4)
    await expect(getStatusBadgeIssues({ children: 'Paid', status: 'success' })).toEqual([])
    await expect(getStatusBadgeIssues({ children: '', status: 'completed', color: 'red', visualStyle: 'light', onClick: fn() })).toHaveLength(5)
  },
}
