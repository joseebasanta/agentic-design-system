import { useState } from 'react'
import type { AnchorHTMLAttributes, Ref } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { AdsProvider, Badge, CompactButton, Icon, TabMenu, TabMenuItem, TabPanel, Tabs } from '@joseebasanta/agentic-design-system'
import type { IconName, TabMenuProps } from '@joseebasanta/agentic-design-system'
import {
  getTabMenuIssues, getTabMenuItemIssues, getTabMenuValueIssues, getTabPanelIssues, getTabsIssues, tabMenuOrientations, tabMenuVisualStyles,
} from './TabMenu.contract'
import { tabMenuDefaults } from './TabMenu.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { ProfileSettings, ScheduleCard, SettingsHeader } from './examples'
import './TabMenu.stories.css'

const defaultTables = argTableFromDefaults(tabMenuDefaults)

const meta = {
  title: 'Components/TabMenu/TabMenu',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-tabmenu',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'actions'],
  component: TabMenu,
  parameters: { layout: 'padded' },
  args: { orientation: tabMenuDefaults.orientation, visualStyle: tabMenuDefaults.visualStyle, title: 'Settings' },
  argTypes: {
    orientation: { control: 'inline-radio', options: tabMenuOrientations, table: defaultTables.orientation },
    visualStyle: { control: 'inline-radio', options: tabMenuVisualStyles, table: defaultTables.visualStyle },
    title: { control: 'text' }, 'aria-label': { control: 'text' },
    actions: { control: false }, children: { control: false }, ref: { control: false },
  },
} satisfies Meta<typeof TabMenu>
export default meta
type Story = StoryObj<typeof meta>

const gallery = { layout: 'padded', controls: { disable: true } }
const pages: [string, IconName][] = [
  ['General', 'settings-2-line'], ['Profile', 'user-line'], ['Company', 'building-2-line'], ['Notifications', 'notification-line'],
  ['Team', 'group-line'], ['Security', 'shield-user-line'], ['Integrations', 'equalizer-line'], ['Localization', 'global-line'],
]
const links = (count: number, icons = false) => pages.slice(0, count).map(([name, icon], index) => (
  <TabMenuItem key={name} href={`#${name.toLowerCase()}`} aria-current={index === 0 ? 'page' : undefined}
    leadingIcon={icons ? <Icon name={icon} /> : undefined}>{name}</TabMenuItem>
))

/** Links to four pages. Change the orientation to see the card and the version without a box. */
export const Playground: Story = {
  tags: ['!manifest'],
  render: (args) => <TabMenu {...args} style={args.orientation === 'vertical' ? { inlineSize: 258 } : undefined}>{links(4, true)}</TabMenu>,
}

/**
 * Put the menu inside `Tabs` when the content is on the same page, with one `TabPanel` per tab.
 * Copy `examples/ScheduleCard.tsx`: it is an example, not a package export.
 */
export const SamePage: Story = {
  name: 'Change what a card shows',
  parameters: gallery,
  render: () => (
    <ScheduleCard kinds={[
      { value: 'meetings', name: 'Meetings', icon: 'discuss-line', entries: [
        { id: '1', title: 'Meeting with James Brown', time: '8:00 to 8:45 AM (UTC)' },
        { id: '2', title: 'Meeting with Laura Perez', time: '9:00 to 9:45 AM (UTC)' },
      ] },
      { value: 'events', name: 'Events', icon: 'calendar-event-line', entries: [{ id: '3', title: 'Design meetup', time: '6:00 to 8:00 PM (UTC)' }] },
      { value: 'holidays', name: 'Holidays', icon: 'sun-line', entries: [] },
    ]} />
  ),
  play: async ({ canvas, userEvent }) => {
    const list = canvas.getByRole('tablist', { name: 'Schedule' })
    await expect(list).toHaveAttribute('aria-orientation', 'horizontal')
    await expect(canvas.getByRole('tab', { selected: true })).toHaveAccessibleName('Meetings')
    await expect(canvas.getByRole('tabpanel', { name: 'Meetings' })).toBeVisible()
    // One stop for Tab, then the arrow keys. They go around, and Home and End work.
    await userEvent.tab()
    await expect(canvas.getByRole('tab', { name: 'Meetings' })).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    await expect(canvas.getByRole('tab', { name: 'Events', selected: true })).toHaveFocus()
    await expect(canvas.getAllByRole('tabpanel')).toHaveLength(1)
    await expect(canvas.getByRole('tabpanel', { name: 'Events' })).toHaveTextContent('Design meetup')
    await userEvent.keyboard('{ArrowRight}{ArrowRight}')
    await expect(canvas.getByRole('tab', { name: 'Meetings', selected: true })).toHaveFocus()
    await userEvent.keyboard('{End}')
    await expect(canvas.getByRole('tabpanel', { name: 'Holidays' })).toHaveTextContent('No holidays today.')
    // Up and down scroll the page, as anywhere else.
    await userEvent.keyboard('{Home}{ArrowDown}')
    await expect(canvas.getByRole('tab', { name: 'Meetings', selected: true })).toHaveFocus()
    await userEvent.tab()
    await expect(canvas.getByRole('tabpanel')).toHaveFocus()
    const tab = canvas.getByRole('tab', { selected: true })
    await expect(document.getElementById(tab.getAttribute('aria-controls')!)).toBe(canvas.getByRole('tabpanel'))
  },
}

/**
 * Give each tab an `href` when it is a page of its own, and leave `Tabs` out. On a small screen the
 * row scrolls. Copy `examples/SettingsHeader.tsx`: it is an example, not a package export.
 */
export const Pages: Story = {
  name: 'Go between the pages of the settings',
  parameters: gallery,
  render: () => (
    <SettingsHeader currentHref="#settings-profile" pages={[
      { name: 'General', href: '#settings-general' }, { name: 'Profile', href: '#settings-profile' }, { name: 'Company', href: '#settings-company' },
      { name: 'Notifications', href: '#settings-notifications' }, { name: 'Privacy & security', href: '#settings-security' }, { name: 'Integrations', href: '#settings-integrations' },
    ]} />
  ),
  play: async ({ canvas, userEvent }) => {
    const nav = canvas.getByRole('navigation', { name: 'Settings' })
    await expect(nav.querySelectorAll('li')).toHaveLength(6)
    await expect(canvas.queryByRole('tab')).toBeNull()
    await expect(canvas.getAllByRole('link').filter((link) => link.getAttribute('aria-current') === 'page').map((link) => link.textContent)).toEqual(['Profile'])
    // Links: each one is a stop for Tab.
    await userEvent.tab()
    await userEvent.tab()
    await expect(canvas.getByRole('link', { name: 'Profile' })).toHaveFocus()
  },
}

const saved = fn()

/**
 * Use a column next to a longer form. Hidden parts keep what people typed.
 * Copy `examples/ProfileSettings.tsx`: it is an example, not a package export.
 */
export const NextToForm: Story = {
  name: 'Split a long form',
  parameters: gallery,
  render: () => <ProfileSettings onSave={saved} profile={{ name: 'Sophia Williams', title: '', email: 'sophia@example.com', phone: '', website: '' }} />,
  play: async ({ canvas, userEvent }) => {
    saved.mockClear()
    await expect(canvas.getByRole('tablist', { name: 'Your account' })).toHaveAttribute('aria-orientation', 'vertical')
    await userEvent.type(canvas.getByRole('textbox', { name: 'Title' }), 'Designer')
    await userEvent.click(canvas.getByRole('tab', { name: 'Contact information' }))
    await expect(canvas.queryByRole('textbox', { name: 'Title' })).toBeNull()
    await expect(canvas.getByRole('textbox', { name: 'Email address' })).toBeVisible()
    // A column uses up and down.
    await userEvent.keyboard('{ArrowRight}')
    await expect(canvas.getByRole('tab', { name: 'Contact information', selected: true })).toHaveFocus()
    await userEvent.keyboard('{ArrowUp}')
    await expect(canvas.getByRole('tab', { name: 'Profile', selected: true })).toHaveFocus()
    await expect(canvas.getByRole('textbox', { name: 'Title' })).toHaveValue('Designer')
    await userEvent.click(canvas.getByRole('button', { name: 'Save changes' }))
    await expect(saved).toHaveBeenCalledWith(expect.objectContaining({ title: 'Designer', email: 'sophia@example.com' }))
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

const box = (element: Element) => element.getBoundingClientRect()
const unread = <Badge size="small" color="red" visualStyle="filled" aria-label="8 new">8</Badge>
const more = <CompactButton size="large" visualStyle="stroke" fullRadius icon={<Icon name="arrow-down-s-line" />} aria-label="Show the calendar" onClick={() => {}} />

export const Matrix: Story = {
  name: 'Figma Matrix · row',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => (
    <div className="tab-story-stack">
      {[2, 3, 4, 5, 6].map((count) => <TabMenu key={count} aria-label={`${count} tabs`}>{links(count)}</TabMenu>)}
      <TabMenu aria-label="With icons" actions={more}>{links(5, true)}</TabMenu>
      <TabMenu aria-label="With numbers">
        <TabMenuItem href="#a" leadingIcon={<Icon name="discuss-line" />} badge={unread}>Meetings</TabMenuItem>
        <TabMenuItem href="#b" aria-current="page" leadingIcon={<Icon name="calendar-event-line" />} badge={unread}>Events</TabMenuItem>
      </TabMenu>
    </div>
  ),
  play: async ({ canvas }) => {
    // Figma: 48 px high, 24 px between tabs, 6 px after the icon, 4 px before the number, a line of 2 px.
    for (const nav of canvas.getAllByRole('navigation')) {
      await expect(box(nav).height).toBe(48)
      const items = [...nav.querySelectorAll('.ads-tab-menu-item')]
      await expect(box(items[0]!).left).toBe(box(nav).left)
      await expect(box(items[1]!).left - box(items[0]!).right).toBeCloseTo(24, 1)
      const text = box(items[0]!.querySelector('.ads-tab-menu-item__label')!)
      await expect(text.top + text.height / 2 - box(nav).top).toBe(24)
      const line = getComputedStyle(nav.querySelector('[aria-current]')!, '::after')
      await expect(line.borderBottomWidth).toBe('2px')
      await expect(box(nav.querySelector('[aria-current]')!).bottom).toBe(box(nav).bottom)
    }
    const item = canvas.getByRole('link', { name: 'Events 8 new' })
    const [icon, label, badge] = ['.ads-tab-menu-item__icon', '.ads-tab-menu-item__label', '.ads-badge'].map((part) => box(item.querySelector(part)!))
    await expect([icon!.width, label!.left - icon!.right, badge!.left - label!.right].map(Math.round)).toEqual([20, 6, 4])
    // The button stays at the end.
    const row = canvas.getByRole('navigation', { name: 'With icons' })
    await expect(box(row.querySelector('button')!).right).toBe(box(row).right)
  },
}

export const Columns: Story = {
  name: 'Figma Matrix · column',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => (
    <div className="tab-story-columns">
      {tabMenuVisualStyles.map((visualStyle) => (
        <div key={visualStyle} className="tab-story-stack tab-story-column">
          {[2, 4, 8].map((count) => (
            <TabMenu key={count} orientation="vertical" visualStyle={visualStyle} title={`${visualStyle} ${count}`} data-count={count}>{links(count, true)}</TabMenu>
          ))}
        </div>
      ))}
      <div className="tab-story-stack tab-story-column">
        <TabMenu orientation="vertical" aria-label="No title">{links(3)}</TabMenu>
        <TabMenu orientation="vertical" title="Numbers and long names">
          <TabMenuItem href="#a" aria-current="page" leadingIcon={<Icon name="discuss-line" />} badge={unread}>Meetings</TabMenuItem>
          <TabMenuItem href="#b" leadingIcon={<Icon name="calendar-event-line" />} badge={unread}>Events with people from other companies</TabMenuItem>
        </TabMenu>
      </div>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    // Figma: rows of 36 px, 8 px apart, below a title of 24 px. The card adds 10 px on each side.
    for (const menu of canvasElement.querySelectorAll<HTMLElement>('[data-count]')) {
      const count = Number(menu.dataset.count)
      const space = menu.classList.contains('ads-tab-menu--card') ? 20 : 0
      await expect([box(menu).width, box(menu).height]).toEqual([258, 24 + count * 44 + space])
      await expect(menu).toHaveAccessibleName(menu.firstElementChild!.textContent!)
      const arrows = [...menu.querySelectorAll('.ads-tab-menu-item__arrow')].filter((arrow) => box(arrow).width > 0)
      await expect(arrows).toHaveLength(1)
      await expect([box(arrows[0]!).width, box(arrows[0]!.firstElementChild!).width]).toEqual([20, 18])
    }
    // The number stays next to the first line of a long name.
    const link = canvas.getByRole('link', { name: 'Events with people from other companies 8 new' })
    const [icon, badge] = ['.ads-tab-menu-item__icon', '.ads-tab-menu-item__badge'].map((part) => box(link.querySelector(part)!).top)
    await expect(box(link).height).toBe(56)
    await expect(badge).toBe(icon)
  },
}

function Controlled({ onValueChange }: { onValueChange: (value: string) => void }) {
  const [value, setValue] = useState('two')
  return (
    <Tabs value={value} onValueChange={(next) => { onValueChange(next); if (next !== 'locked') setValue(next) }}>
      <TabMenu aria-label="Outer">
        <TabMenuItem value="one">One</TabMenuItem>
        <TabMenuItem value="two">Two</TabMenuItem>
        <TabMenuItem value="locked">Locked</TabMenuItem>
        <TabMenuItem value="stopped" onClick={(event) => event.preventDefault()}>Stopped</TabMenuItem>
      </TabMenu>
      {/* One panel for every tab also works, such as a list that a server filters. */}
      <TabPanel value={value}>
        <TabMenu aria-label="Links in a panel">{links(2)}</TabMenu>
        <Tabs defaultValue="one">
          <TabMenu aria-label="Inner"><TabMenuItem value="one">First</TabMenuItem><TabMenuItem value="two">Second</TabMenuItem></TabMenu>
          <TabPanel value="one">First content</TabPanel>
          <TabPanel value="two">Second content</TabPanel>
        </Tabs>
      </TabPanel>
    </Tabs>
  )
}

const changed = fn()

export const State: Story = {
  name: 'Let the product decide, and nest menus',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <Controlled onValueChange={changed} />,
  play: async ({ canvas, userEvent }) => {
    changed.mockClear()
    await userEvent.click(canvas.getByRole('tab', { name: 'Two' }))
    await userEvent.click(canvas.getByRole('tab', { name: 'Stopped' }))
    await expect(changed).not.toHaveBeenCalled()
    await userEvent.click(canvas.getByRole('tab', { name: 'Locked' }))
    await expect(changed).toHaveBeenCalledWith('locked')
    await expect(canvas.getByRole('tab', { name: 'Two' })).toHaveAttribute('aria-selected', 'true')
    await userEvent.click(canvas.getByRole('tab', { name: 'One' }))
    await expect(canvas.getByRole('tabpanel', { name: 'One' })).toBeVisible()
    // Menus inside a panel are on their own.
    await expect(canvas.getByRole('navigation', { name: 'Links in a panel' })).toBeVisible()
    changed.mockClear()
    await userEvent.click(canvas.getByRole('tab', { name: 'Second' }))
    await expect(canvas.getByText('Second content')).toBeVisible()
    await expect(canvas.getByText('First content')).not.toBeVisible()
    await expect(changed).not.toHaveBeenCalled()
  },
}

const followed = fn()

/** As the one of a router: it knows which page people are on, and stays on the page. */
function RouterLink({ href, ref, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { ref?: Ref<HTMLAnchorElement> }) {
  return <a {...props} ref={ref} href={href} aria-current={href === '#localization' ? 'page' : undefined}
    onClick={(event) => { event.preventDefault(); followed(href) }} />
}

export const Narrow: Story = {
  name: 'Scroll on a small screen, in both directions',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => (
    <AdsProvider linkComponent={RouterLink}>
      <div className="tab-story-stack tab-story-narrow">
        {(['ltr', 'rtl'] as const).map((dir) => (
          <div key={dir} dir={dir} className="tab-story-stack">
            <TabMenu aria-label={`${dir} row`} actions={more}>
              {pages.map(([name]) => <TabMenuItem key={name} href={`#${name.toLowerCase()}`}>{name}</TabMenuItem>)}
            </TabMenu>
            <TabMenu aria-label={`${dir} column`} orientation="vertical">
              <TabMenuItem href="#team">Team</TabMenuItem>
              <TabMenuItem href="#localization">Localization</TabMenuItem>
            </TabMenu>
            <Tabs defaultValue="General">
              <TabMenu aria-label={`${dir} tabs`}>{pages.map(([name]) => <TabMenuItem key={name} value={name}>{name}</TabMenuItem>)}</TabMenu>
              {pages.map(([name]) => <TabPanel key={name} value={name}>{name}</TabPanel>)}
            </Tabs>
          </div>
        ))}
      </div>
    </AdsProvider>
  ),
  play: async ({ canvas, userEvent }) => {
    const inView = (item: Element) => {
      const row = box(item.closest('.ads-tab-menu__list')!)
      return box(item).left >= row.left - 0.5 && box(item).right <= row.right + 0.5
    }
    for (const dir of ['ltr', 'rtl']) {
      const row = canvas.getByRole('navigation', { name: `${dir} row` })
      await expect(box(row).width).toBe(320)
      // The router marked the last link, and the row starts there.
      const current = row.querySelector('[aria-current="page"]')!
      await expect(current).toHaveTextContent('Localization')
      await expect(inView(current)).toBe(true)
      await expect(inView(row.querySelector('a')!)).toBe(false)
      const list = canvas.getByRole('tablist', { name: `${dir} tabs` })
      const tabs = [...list.querySelectorAll('[role="tab"]')]
      await userEvent.click(tabs[0]!)
      await userEvent.keyboard(dir === 'ltr' ? '{ArrowRight}' : '{ArrowLeft}')
      await expect(tabs[1]).toHaveFocus()
      await userEvent.keyboard('{End}')
      await expect(tabs[7]).toHaveFocus()
      await expect(inView(tabs[7]!)).toBe(true)
    }
    await userEvent.click(canvas.getAllByRole('link', { name: 'Team' })[1]!)
    await expect(followed).toHaveBeenCalledWith('#team')
  },
}

export const Themes: Story = {
  name: 'Use readable colors in every theme',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="tab-story-themes">{([['light', 'blue', 'gray'], ['dark', 'blue', 'gray'], ['light', 'purple', 'slate'], ['light', 'orange', 'gray'], ['dark', 'orange', 'gray'], ['dark', 'sky', 'slate']] as const).map(([mode, brand, neutral]) =>
    <div key={mode + brand} className="tab-story-theme" data-color-scope="" data-color-mode={mode} data-color-brand={brand} data-color-neutral={neutral}>
      <TabMenu aria-label={`${mode} ${brand} row`}>{links(2, true)}</TabMenu>
      <TabMenu orientation="vertical" title={`${mode} ${brand}`}>{links(3, true)}</TabMenu>
    </div>)}</div>,
}

export const UsageProblems: Story = {
  name: 'Warn about usage problems',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  // Untyped code can pass anything. It must still render.
  render: () => <TabMenu {...{ orientation: 'diagonal', visualStyle: 'card', 'aria-label': 'Fallback' } as unknown as TabMenuProps}>{links(2)}</TabMenu>,
  play: async ({ canvas }) => {
    await expect(box(canvas.getByRole('navigation', { name: 'Fallback' })).height).toBe(48)
    await expect(getTabMenuIssues({ 'aria-label': 'Settings' })).toEqual([])
    await expect(getTabMenuIssues({ title: 'Settings', orientation: 'vertical', visualStyle: 'ghost' })).toEqual([])
    await expect(getTabMenuIssues({ orientation: 'diagonal', visualStyle: 'card' })).toHaveLength(3)
    await expect(getTabMenuIssues({ title: 'Settings', orientation: 'vertical', actions: 'x' })[0]).toContain('horizontal')
    await expect(getTabMenuItemIssues({ children: 'Team', href: '/team', 'aria-current': 'page' }, true, false)).toEqual([])
    await expect(getTabMenuItemIssues({ children: 'Team', value: 'team' }, true, true)).toEqual([])
    await expect(getTabMenuItemIssues({ children: '', href: '#' }, true, false)).toHaveLength(2)
    await expect(getTabMenuItemIssues({ children: 'Team', href: '/team', 'aria-current': 'page' }, true, true)).toHaveLength(3)
    await expect(getTabMenuItemIssues({ children: 'Team' }, false, false)[0]).toContain('inside TabMenu')
    await expect(getTabsIssues({ defaultValue: 'a' })).toEqual([])
    await expect(getTabsIssues({})[0]).toContain('defaultValue')
    await expect(getTabsIssues({ value: 'a' })[0]).toContain('onValueChange')
    await expect(getTabPanelIssues({ value: 'a' }, true)).toEqual([])
    await expect(getTabPanelIssues({}, false)).toHaveLength(2)
    await expect(getTabMenuValueIssues('a', ['a', 'b'], true)).toEqual([])
    await expect(getTabMenuValueIssues('a', ['a', 'b'], false)[0]).toContain('<TabPanel value="a">')
    await expect(getTabMenuValueIssues('c', ['a', 'a'], false)).toHaveLength(2)
  },
}
