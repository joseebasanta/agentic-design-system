import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import {
  ActivityFeed, ActivityFeedComment, ActivityFeedFile, ActivityFeedFilter, ActivityFeedItem, ActivityFeedStatus,
  CompactButton, Icon, LinkButton,
} from '@joseebasanta/agentic-design-system'
import type { ActivityFeedFilterProps, ActivityFeedItemProps, ActivityFeedStatusProps } from '@joseebasanta/agentic-design-system'
import {
  activityFeedItemStatuses, activityFeedStatuses, getActivityFeedCommentIssues, getActivityFeedFileIssues,
  getActivityFeedFilterIssues, getActivityFeedIssues, getActivityFeedItemIssues, getActivityFeedStatusIssues,
} from './ActivityFeed.contract'
import { contrastRatio } from '../../storybook/contrast'
import { ActivityPanel, AgentRun } from './examples'
import './ActivityFeed.stories.css'

const more = <CompactButton size="medium" fullRadius icon={<Icon name="more-2-line" />} aria-label="More for this activity" onClick={fn()} />
const reply = <LinkButton underline="interaction" onClick={fn()}>Reply</LinkButton>
const uploaded = <><strong>Wei Chen</strong> uploaded <strong>Q2 financial report</strong></>

const meta = {
  title: 'Components/ActivityFeed/ActivityFeed',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-activityfeed',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'layout'],
  component: ActivityFeed,
  parameters: { layout: 'padded' },
  args: {
    children: [
      <ActivityFeedItem
        key="file"
        avatar="WC"
        title={<><strong>Wei Chen</strong> uploaded <strong>Q2 financial report</strong></>}
        time="4 min ago"
        actions={<CompactButton size="medium" fullRadius icon={<Icon name="more-2-line" />} aria-label="More for Q2 financial report" onClick={() => {}} />}
      >
        <ActivityFeedFile sublabel="4 MB" href="/files/apex-report.pdf">apex-report.pdf</ActivityFeedFile>
      </ActivityFeedItem>,
      <ActivityFeedItem
        key="risk"
        icon={<Icon name="error-warning-line" />}
        status="error"
        title={<><strong>Risk System</strong> detected unusual activity in Account #8842</>}
        time="2 days ago"
      />,
    ],
  },
  argTypes: { children: { control: false } },
} satisfies Meta<typeof ActivityFeed>
export default meta
type Story = StoryObj<typeof meta>

const gallery = { layout: 'padded', controls: { disable: true } }
/** Stories that render their own feed do not use the args. */
type GalleryStory = StoryObj

/** The list only joins the rows. Everything else is set on each `ActivityFeedItem`. */
export const Playground: Story = {
  tags: ['!manifest'],
  render: (args) => <div className="activity-feed-story-column"><ActivityFeed {...args} /></div>,
}

/**
 * Show what a team did, newest first, with filters when the list is long. Copy
 * `examples/ActivityPanel.tsx`: it is an example, not a package export.
 */
export const ProjectActivity: GalleryStory = {
  name: 'Show project activity',
  parameters: gallery,
  render: () => <ActivityPanel onReply={fn()} onMore={fn()} activities={[
    { id: '1', kind: 'file', who: 'Wei Chen', action: 'uploaded', target: 'Q2 financial report', time: '4 min ago', dateTime: '2026-03-21T15:08Z', files: [{ name: 'apex-report.pdf', size: '4 MB', href: '/files/apex-report.pdf' }, { name: 'wei-chen.csv', size: '16 KB', href: '/files/wei-chen.csv' }] },
    { id: '2', kind: 'comment', who: 'Sophia Williams', action: 'commented on your', target: 'Market Analysis Report', time: '6 hours ago', dateTime: '2026-03-21T09:12Z', comment: 'How are you qualifying enterprise leads?' },
    { id: '3', kind: 'risk', who: 'Risk System', action: 'detected unusual activity in Account #8842', time: '2 days ago', dateTime: '2026-03-19T11:40Z' },
    { id: '4', kind: 'task', who: 'James Brown', action: 'completed sprint', target: 'UI Revamp Phase 1', time: '4 days ago', dateTime: '2026-03-17T16:25Z', results: [{ text: '12 tasks completed', status: 'success' }, { text: '2 tasks moved to Sprint 25', status: 'pending' }] },
  ]} />,
}

/**
 * Show the steps an agent took, oldest first, so people can check the work and see what is
 * waiting for them. Copy `examples/AgentRun.tsx`: it is an example, not a package export.
 */
export const AgentSteps: GalleryStory = {
  name: 'Show what an agent did',
  parameters: gallery,
  render: () => <AgentRun steps={[
    { id: '1', icon: 'search-line', action: 'Searched the drive for', target: 'supplier contracts', time: '10:02', dateTime: '2026-03-21T10:02Z' },
    { id: '2', icon: 'file-list-2-line', action: 'Read', target: '14 contracts', time: '10:03', dateTime: '2026-03-21T10:03Z', result: { text: '2 files could not be opened', status: 'warning' } },
    { id: '3', icon: 'file-edit-line', action: 'Wrote', target: 'Renewal summary', time: '10:05', dateTime: '2026-03-21T10:05Z', file: { name: 'renewal-summary.pdf', size: '320 KB', href: '/files/renewal-summary.pdf' } },
    { id: '4', icon: 'mail-line', tone: 'information', action: 'Drafted an email to', target: '3 suppliers', time: '10:06', dateTime: '2026-03-21T10:06Z', result: { text: 'Waiting for your approval', status: 'pending' } },
  ]} />,
}

/**
 * Show the history of one record. Use exact dates, because people check them, and leave out
 * `actions` when nothing can be done with a row.
 */
export const RecordHistory: GalleryStory = {
  name: 'Show the history of a record',
  parameters: gallery,
  render: () => <ActivityFeed aria-label="History of report TR78221F9-0442" className="activity-feed-story-column">
    <ActivityFeedItem icon={<Icon name="history-line" />} title={<>Processing period <strong>extended to Q2</strong></>} time="28 Mar 2026, 14:30" dateTime="2026-03-28T14:30Z" />
    <ActivityFeedItem icon={<Icon name="mail-line" />} title={<>Reminder sent to <strong>James Brown</strong></>} time="25 Mar 2026, 3:12" dateTime="2026-03-25T03:12Z" />
    <ActivityFeedItem icon={<Icon name="shield-check-line" />} status="success" title={<><strong>Portfolio analysis verified</strong> by the risk team</>} time="21 Mar 2026, 9:45" dateTime="2026-03-21T09:45Z" />
  </ActivityFeed>,
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

/** List, names, time, decorative parts, and what each control does. */
export const Behavior: GalleryStory = {
  name: 'List, names and native attributes',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <ActivityFeed className="custom" aria-label="Project activity">
    <ActivityFeedItem id="file" className="custom-item" title={uploaded} time="4 min ago" dateTime="2026-03-21T03:12Z" actions={more}
      avatar={<img alt="" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='80'/%3E" />}>
      <ActivityFeedFile sublabel="4 MB" href="/files/apex-report.pdf">apex-report.pdf</ActivityFeedFile>
      <ActivityFeedFile onClick={onDownload} downloadLabel="Descargar wei-chen.csv">wei-chen.csv</ActivityFeedFile>
      <ActivityFeedFile>notes.txt</ActivityFeedFile>
    </ActivityFeedItem>
    <ActivityFeedItem icon={<Icon name="robot-2-line" size={16} />} title="Agent finished" time="1 hour ago">{null}{false}</ActivityFeedItem>
  </ActivityFeed>,
  play: async ({ canvas, canvasElement, userEvent }) => {
    onDownload.mockClear()
    const list = canvas.getByRole('list', { name: 'Project activity' })
    await expect(list.tagName).toBe('OL')
    await expect(list).toHaveClass('ads-activity-feed', 'custom')
    const [first, second] = canvas.getAllByRole('listitem')
    await expect(first).toHaveClass('ads-activity-feed-item', 'custom-item')
    await expect(first).toHaveAttribute('id', 'file')
    await expect(first.querySelector('time')).toHaveAttribute('datetime', '2026-03-21T03:12Z')
    await expect(second.querySelector('time')).not.toHaveAttribute('datetime')
    // The words stay apart when copied or read aloud.
    await expect(first.querySelector('.ads-activity-feed-item__title')).toHaveTextContent('Wei Chen uploaded Q2 financial report 4 min ago')
    for (const marker of canvasElement.querySelectorAll('.ads-activity-feed-item__marker')) await expect(marker).toHaveAttribute('aria-hidden', 'true')
    const photo = first.querySelector('img')!.getBoundingClientRect()
    await expect([photo.width, photo.height]).toEqual([32, 32])
    const glyph = second.querySelector('.ads-icon')!.getBoundingClientRect()
    await expect([glyph.width, glyph.height]).toEqual([20, 20])
    // Empty children count as no details.
    await expect(second).toHaveClass('ads-activity-feed-item--title-only')

    const link = canvas.getByRole('link', { name: 'Download apex-report.pdf' })
    await expect(link).toHaveAttribute('href', '/files/apex-report.pdf')
    await expect(link).toHaveAttribute('download')
    await userEvent.tab()
    await expect(link).toHaveFocus()
    await expect(getComputedStyle(link).outlineWidth).toBe('2px')
    await userEvent.tab()
    const button = canvas.getByRole('button', { name: 'Descargar wei-chen.csv' })
    await expect(button).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(onDownload).toHaveBeenCalledTimes(1)
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: 'More for this activity' })).toHaveFocus()
    await expect(canvas.getByText('notes.txt').closest('.ads-activity-feed-file')!.querySelector('a, button')).toBeNull()
  },
}
const onDownload = fn()

/** The example filters the list, keeps one filter on, and says when there is nothing. */
export const FilterTheList: GalleryStory = {
  name: 'Filter the list',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: ProjectActivity.render,
  play: async ({ canvas, userEvent }) => {
    const pressed = () => canvas.getAllByRole('button', { pressed: true }).map((button) => button.textContent)
    await expect(canvas.getByRole('group', { name: 'Filter activity' })).toBeVisible()
    await expect(pressed()).toEqual(['All activity'])
    await expect(canvas.getAllByRole('listitem')).toHaveLength(4)
    await userEvent.click(canvas.getByRole('button', { name: 'Comments' }))
    await expect(pressed()).toEqual(['Comments'])
    await expect(canvas.getAllByRole('listitem')).toHaveLength(1)
    await expect(canvas.getByRole('button', { name: 'Reply' })).toHaveAccessibleDescription('How are you qualifying enterprise leads?')
  },
}

const longName = 'consolidated-financial-statements-2026-final-reviewed-and-signed.pdf'

/** Long text wraps, and the line reaches from each avatar to the next. */
export const LongContent: GalleryStory = {
  name: 'Long text in a narrow space',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="activity-feed-story-narrow">
    <ActivityFeed>
      <ActivityFeedItem avatar="WC" title={<><strong>Wei Chen</strong> asked for changes in <LinkButton appearance="strong" underline="interaction" href="#report">Q2 consolidated financial report</LinkButton></>} time="4 min ago" actions={more}>
        <ActivityFeedFile sublabel="4 MB" href="/files/report.pdf">{longName}</ActivityFeedFile>
        <ActivityFeedComment actions={reply}>Please revise the risk metrics and review the portfolio allocations before Friday.</ActivityFeedComment>
        <ActivityFeedStatus status="warning">12 of 48 checks need a second person to look at them</ActivityFeedStatus>
      </ActivityFeedItem>
      <ActivityFeedItem icon={<Icon name="robot-2-line" />} title="The nightly agent finished checking every open account" time="yesterday" actions={more} />
      <ActivityFeedItem avatar="JB" title={<><strong>James Brown</strong> replied</>} time="yesterday" />
    </ActivityFeed>
  </div>,
  play: async ({ canvas, canvasElement }) => {
    // Not scrollWidth: CompactButton's invisible click area reaches 2 px past the edge.
    const edge = canvasElement.querySelector('.activity-feed-story-narrow')!.getBoundingClientRect().right
    for (const part of canvasElement.querySelectorAll('.ads-activity-feed-item *')) await expect(part.getBoundingClientRect().right).toBeLessThanOrEqual(edge)
    const rows = canvas.getAllByRole('listitem')
    for (const [index, row] of rows.entries()) {
      const next = rows[index + 1]
      const line = getComputedStyle(row, '::before')
      if (!next) { await expect(line.display).toBe('none'); continue }
      // 4 px of space on both sides of every avatar.
      const rect = row.getBoundingClientRect()
      await expect(parseFloat(line.top)).toBe(36)
      await expect(rect.bottom - parseFloat(line.bottom)).toBeCloseTo(next.querySelector('.ads-activity-feed-item__marker')!.getBoundingClientRect().top - 4, 1)
    }
    // Reply moves below a long comment.
    await expect(canvas.getByRole('button', { name: 'Reply' }).getBoundingClientRect().top).toBeGreaterThan(canvas.getByText(/Please revise/).getBoundingClientRect().bottom)
    // A link in the title does not make its lines taller than 20 px.
    await expect(rows[0].querySelector('.ads-activity-feed-item__title')!.getBoundingClientRect().height % 20).toBe(0)
  },
}

/** The Figma types, at their Figma size. The Avatar Group type is tested in CompactAvatarGroup.stories.tsx. */
export const TypeMatrix: GalleryStory = {
  name: 'Figma Matrix · types',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="activity-feed-story-matrix">
    <ActivityFeed>
      <ActivityFeedItem avatar="WC" title={uploaded} time="4 min ago" actions={more} />
      <ActivityFeedItem avatar="WC" title={uploaded} time="4 min ago" actions={more}>
        <ActivityFeedFile sublabel="4mb" href="#file">apex-report.pdf</ActivityFeedFile>
        <ActivityFeedFile sublabel="4mb" href="#file">apex-report.pdf</ActivityFeedFile>
      </ActivityFeedItem>
      <ActivityFeedItem avatar="WC" title={uploaded} time="4 min ago" actions={more}>
        <ActivityFeedComment actions={reply}>How are you qualifying enterprise leads?</ActivityFeedComment>
      </ActivityFeedItem>
      <ActivityFeedItem avatar="WC" title={uploaded} time="4 min ago" actions={more}>
        <ActivityFeedStatus status="success">12 tasks completed</ActivityFeedStatus>
        <ActivityFeedStatus status="success">12 tasks completed</ActivityFeedStatus>
      </ActivityFeedItem>
      {activityFeedItemStatuses.map((status) => <ActivityFeedItem key={status} icon={<Icon name="user-6-line" />} status={status} title={<><strong>Icon</strong> {status}</>} time="4 min ago" />)}
    </ActivityFeed>
  </div>,
  play: async ({ canvas }) => {
    const rows = canvas.getAllByRole('listitem').slice(0, 4)
    // Figma heights, plus the 32 px gap that each row carries below it.
    await expect(rows.map((row) => row.getBoundingClientRect().height - 32)).toEqual([32, 56, 64, 56])
    for (const [index, row] of rows.entries()) {
      const at = (selector: string) => {
        const [part, base] = [row.querySelector(selector)!.getBoundingClientRect(), row.getBoundingClientRect()]
        return [part.left - base.left, part.top - base.top]
      }
      const top = index === 0 ? 6 : 0
      await expect(at('.ads-activity-feed-item__title')).toEqual([48, top])
      await expect(at('.ads-compact-button')).toEqual([620, top])
      if (index) await expect(at('.ads-activity-feed-item__details')).toEqual([48, 28])
    }
  },
}

const pseudo = {
  hover: ['.activity-feed-story-hover', '.activity-feed-story-hover .ads-activity-feed-file__download', '.activity-feed-story-hover .ads-link-button'],
  focusVisible: ['.activity-feed-story-focus', '.activity-feed-story-focus .ads-activity-feed-file__download'],
}

/** Every variant of the four smaller Figma sets, and the focus states Figma does not have. */
export const PartsMatrix: GalleryStory = {
  name: 'Figma Matrix · filters, files, comments and results',
  tags: ['test-only', '!manifest'],
  parameters: { ...gallery, pseudo },
  render: () => <div className="activity-feed-story-parts">
    <div className="activity-feed-story-row" data-testid="filters">
      {(['', 'activity-feed-story-hover', 'activity-feed-story-focus'] as const).map((state) =>
        <ActivityFeedFilter key={state} className={state} aria-pressed={false} onClick={fn()} leadingIcon={<Icon name="file-list-2-line" />}>Selected</ActivityFeedFilter>)}
      <ActivityFeedFilter aria-pressed onClick={fn()} leadingIcon={<Icon name="file-list-2-line" />}>Selected</ActivityFeedFilter>
      <ActivityFeedFilter aria-pressed onClick={fn()}>Selected</ActivityFeedFilter>
    </div>
    <div className="activity-feed-story-row" data-testid="files">
      {(['', 'activity-feed-story-hover', 'activity-feed-story-focus'] as const).map((state) =>
        <ActivityFeedFile key={state} className={state} sublabel="4mb" href="#file">apex-report.pdf</ActivityFeedFile>)}
    </div>
    <div className="activity-feed-story-row" data-testid="comments">
      <ActivityFeedComment actions={reply}>How are you qualifying enterprise leads?</ActivityFeedComment>
      <ActivityFeedComment className="activity-feed-story-hover">No reply button</ActivityFeedComment>
    </div>
    <div className="activity-feed-story-row" data-testid="results">
      {activityFeedStatuses.map((status) => <ActivityFeedStatus key={status} status={status}>12 tasks completed</ActivityFeedStatus>)}
    </div>
  </div>,
  play: async ({ canvas, userEvent }) => {
    // Text width depends on the machine's font rendering, so compare the space around it.
    // Figma: 103 - 59, 220 - 150, 360 - 269 - 37 and 171 - 129 px, and the full heights.
    for (const [id, text, space, height] of [
      ['filters', '.ads-activity-feed-filter__label', 44, 28],
      ['files', '.ads-activity-feed-file__text', 70, 28],
      ['comments', '.ads-activity-feed-comment__text, .ads-link-button', 54, 36],
      ['results', '.ads-activity-feed-status__text', 42, 28],
    ] as const) {
      const part = canvas.getByTestId(id).children[0]
      const rect = part.getBoundingClientRect()
      const words = [...part.querySelectorAll(text)].reduce((sum, element) => sum + element.getBoundingClientRect().width, 0)
      await expect(rect.width - words, `${id}: space around the text`).toBeCloseTo(space, 1)
      await expect(rect.height, `${id}: height`).toBe(height)
    }
    // Pointing at the text does nothing, because the bubble is not a button. Pointing at Reply does.
    const comment = canvas.getByTestId('comments').children[0] as HTMLElement
    const fill = () => { comment.getAnimations().forEach((animation) => animation.finish()); return getComputedStyle(comment).backgroundColor }
    const rest = fill()
    await userEvent.hover(canvas.getByText('How are you qualifying enterprise leads?'))
    await expect(fill()).toBe(rest)
  },
}

/** Text keeps 4.5:1 and controls 3:1 in every mode, neutral and brand. */
export const ThemeSurfaces: GalleryStory = {
  name: 'Use readable text and icons in every theme',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="activity-feed-story-themes">{([['blue', 'gray'], ['purple', 'slate'], ['orange', 'gray'], ['sky', 'slate']] as const).flatMap(([brand, neutral]) =>
    (['light', 'dark'] as const).map((mode) => <div key={`${mode}-${brand}`} className="activity-feed-story-theme"
      data-color-scope="" data-color-mode={mode} data-color-brand={brand} data-color-neutral={neutral}>
      <h3>{mode} / {brand} / {neutral}</h3>
      <div className="activity-feed-story-row">
        <ActivityFeedFilter aria-pressed onClick={fn()} leadingIcon={<Icon name="file-list-2-line" />}>Files</ActivityFeedFilter>
        <ActivityFeedFilter aria-pressed={false} onClick={fn()} leadingIcon={<Icon name="chat-1-line" />}>Comments</ActivityFeedFilter>
      </div>
      <ActivityFeed>
        <ActivityFeedItem avatar="WC" title={<><strong>Wei Chen</strong> uploaded a file</>} time="4 min ago" actions={more}>
          <ActivityFeedFile sublabel="4 MB" href="#file">apex-report.pdf</ActivityFeedFile>
        </ActivityFeedItem>
        <ActivityFeedItem icon={<Icon name="robot-2-line" />} title={<><strong>Agent</strong> commented</>} time="1 hour ago">
          <ActivityFeedComment actions={reply}>Ready for you to check?</ActivityFeedComment>
          <ActivityFeedStatus status="success">12 tasks completed</ActivityFeedStatus>
        </ActivityFeedItem>
      </ActivityFeed>
    </div>))}</div>,
  play: async ({ canvasElement }) => {
    const themes = [...canvasElement.querySelectorAll<HTMLElement>('.activity-feed-story-theme')]
    await expect(themes).toHaveLength(8)
    for (const theme of themes) {
      const surface = getComputedStyle(theme).backgroundColor
      for (const [part, minimum, filled] of [
        ['filter[aria-pressed="true"]', 4.5, true], ['filter[aria-pressed="false"]', 4.5, true],
        ['item__title', 4.5], ['item__time', 4.5], ['item__marker', 4.5, true], ['item__marker--neutral', 3, true],
        ['file__text', 4.5], ['file__download', 3], ['comment__text', 4.5], ['status__text', 4.5],
      ] as const) {
        const element = theme.querySelector(`.ads-activity-feed-${part}`)!
        const style = getComputedStyle(element)
        await expect(contrastRatio(style.color, filled ? style.backgroundColor : surface, surface), `${theme.firstElementChild!.textContent}: ${part}`).toBeGreaterThanOrEqual(minimum)
      }
    }
  },
}

/** Development warnings for JavaScript callers and values that come from data. */
export const ContractWarnings: GalleryStory = {
  name: 'Catch unsupported usage during development',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => {
    // What an untyped caller might pass.
    const item = { status: 'danger' } as unknown as Partial<ActivityFeedItemProps>
    const result = { status: 'done' } as unknown as Pick<ActivityFeedStatusProps, 'status'>
    return <ActivityFeed>
      <ActivityFeedItem {...item} icon={<Icon name="robot-2-line" />} title="Agent finished" time="Now"><ActivityFeedStatus {...result}>3 checks</ActivityFeedStatus></ActivityFeedItem>
    </ActivityFeed>
  },
  play: async ({ canvasElement }) => {
    await expect(canvasElement.querySelector('.ads-activity-feed-item__marker')).toHaveClass('ads-activity-feed-item__marker--neutral')
    await expect(canvasElement.querySelector('.ads-activity-feed-status__icon')).toHaveClass('ads-activity-feed-status__icon--pending')

    await expect(getActivityFeedIssues(1)).toEqual([])
    await expect(getActivityFeedIssues(0)).toHaveLength(1)

    const icon = <Icon name="robot-2-line" />
    const person = { title: 'Wei Chen replied', time: 'Now', avatar: 'WC' }
    const system = { title: 'Agent finished', time: 'Now', icon }
    await expect(getActivityFeedItemIssues({ ...person, dateTime: '2026-03-21T03:12Z' })).toEqual([])
    await expect(getActivityFeedItemIssues({ ...system, status: 'success' })).toEqual([])
    for (const bad of [
      { ...person, title: undefined }, { ...person, time: '' }, { ...person, dateTime: '4 min ago' }, { ...person, avatar: undefined },
      { ...person, icon }, { ...person, status: 'error' }, { ...system, status: 'danger' },
    ]) await expect(getActivityFeedItemIssues(bad)).toHaveLength(1)

    await expect(getActivityFeedFileIssues({ children: 'a.pdf' })).toEqual([])
    await expect(getActivityFeedFileIssues({ children: 'a.pdf', href: '/a.pdf', downloadLabel: 'Descargar a.pdf' })).toEqual([])
    await expect(getActivityFeedFileIssues({ children: ' ' })).toHaveLength(1)
    await expect(getActivityFeedFileIssues({ children: 'a.pdf', downloadLabel: 'Descargar a.pdf' })).toHaveLength(1)

    await expect(getActivityFeedCommentIssues({ children: 'Hi' })).toEqual([])
    await expect(getActivityFeedCommentIssues({})).toHaveLength(1)
    await expect(getActivityFeedStatusIssues({ children: '3 checks', status: 'pending' })).toEqual([])
    await expect(getActivityFeedStatusIssues({ children: '', status: 'done' })).toHaveLength(2)

    const filter = { children: 'Files', 'aria-pressed': false, onClick: fn() } satisfies ActivityFeedFilterProps
    await expect(getActivityFeedFilterIssues(filter)).toEqual([])
    await expect(getActivityFeedFilterIssues({ children: 'Files' })).toHaveLength(2)
    await expect(getActivityFeedFilterIssues({ ...filter, children: '' })).toHaveLength(1)
  },
}
