import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, waitFor, within } from 'storybook/test'
import { AdsProvider, Button, Icon, Pagination } from '@joseebasanta/agentic-design-system'
import type { AdsLinkProps, PaginationProps } from '@joseebasanta/agentic-design-system'
import { getPaginationIssues } from './Pagination.contract'
import { paginationDefaults } from './Pagination.defaults'
import { getCells, toPage, toPageCount } from './Pagination.pages'
import { argTableFromDefaults } from '../../storybook/argTable'
import { articles, members } from './Pagination.fixtures'
import { ArticleResults, MemberList } from './examples'
import './Pagination.stories.css'

const defaultTables = argTableFromDefaults(paginationDefaults)
const flag = (name: 'fullRadius' | 'joined' | 'showFirstLast' | 'showPreviousNext' | 'showPageLabel') => ({ control: 'boolean' as const, table: defaultTables[name] })
const text = (name: 'pageLabel' | 'itemLabel' | 'firstLabel' | 'previousLabel' | 'nextLabel' | 'lastLabel' | 'aria-label') => ({ control: 'text' as const, table: defaultTables[name] })

/** Keeps the page, as a product does. */
function Live({ page: initial, onPageChange, ...props }: PaginationProps) {
  const [page, setPage] = useState(initial)
  return <Pagination {...props} page={page} onPageChange={(next) => { onPageChange?.(next); setPage(next) }} />
}

const meta = {
  title: 'Components/Pagination',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'actions'],
  component: Pagination,
  parameters: { layout: 'padded' },
  args: { page: 2, pageCount: 16, onPageChange: fn() },
  argTypes: {
    page: { control: { type: 'number', min: 1 } },
    pageCount: { control: { type: 'number', min: 1 } },
    getHref: { control: false },
    onPageChange: { control: false },
    trailingContent: { control: false },
    fullRadius: flag('fullRadius'),
    joined: flag('joined'),
    showFirstLast: flag('showFirstLast'),
    showPreviousNext: flag('showPreviousNext'),
    showPageLabel: flag('showPageLabel'),
    pageLabel: text('pageLabel'),
    itemLabel: text('itemLabel'),
    firstLabel: text('firstLabel'),
    previousLabel: text('previousLabel'),
    nextLabel: text('nextLabel'),
    lastLabel: text('lastLabel'),
    'aria-label': text('aria-label'),
    ref: { control: false },
  },
  render: (args) => <Live key={args.page} {...args} />,
} satisfies Meta<typeof Pagination>
export default meta
type Story = StoryObj<typeof meta>

/** Go through the pages, or change how many there are. */
export const Playground: Story = { tags: ['!manifest'] }

const gallery = { layout: 'padded', controls: { disable: true } }

/**
 * Pages of a list that is already loaded, with a choice of how many rows to show.
 * Copy `examples/MemberList.tsx`: it is an example, not a package export.
 */
export const UnderAList: Story = {
  name: 'Under a list of members',
  parameters: gallery,
  render: () => <MemberList members={members} />,
  play: async ({ canvas, userEvent, step }) => {
    const nav = within(canvas.getByRole('navigation', { name: 'Pages of members' }))
    await step('Next shows the next members, and says so', async () => {
      await userEvent.click(nav.getByRole('button', { name: 'Next page' }))
      await expect(nav.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page')
      await expect(nav.getAllByRole('status').at(-1)).toHaveTextContent('Page 2 of 16')
      await expect(canvas.getByText('laura.1@example.com')).toBeVisible()
    })
    await step('With more rows on a page, the same members stay in view', async () => {
      await userEvent.click(nav.getByRole('button', { name: '5 / page' }))
      const item = await within(document.body).findByRole('menuitemcheckbox', { name: '10 / page' })
      await userEvent.click(item)
      await expect(nav.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page')
      await expect(canvas.getByText('laura.1@example.com')).toBeVisible()
      await expect(canvas.getAllByRole('listitem').length).toBeGreaterThan(10)
    })
  },
}

/**
 * Results of a search, where every page is a link people can share and open in a new tab.
 * Copy `examples/ArticleResults.tsx`: it is an example, not a package export.
 */
export const PagesWithAnAddress: Story = {
  name: 'Pages with their own address',
  parameters: gallery,
  render: () => <ArticleResults articles={articles} query="team" page={2} pageCount={9} />,
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Page 3' })).toHaveAttribute('href', '?q=team&page=3')
    await expect(canvas.getByRole('link', { name: 'Page 2', current: 'page' })).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'Last page' })).toHaveAttribute('href', '?q=team&page=9')
  },
}

/** Three looks for the same thing: separate, round or joined. Use one in a product, to match the shapes around it. */
export const Looks: Story = {
  name: 'Separate, round or joined',
  parameters: gallery,
  render: () => (
    <div className="pagination-story-stack">
      <Live page={2} pageCount={16} aria-label="Separate" />
      <Live page={2} pageCount={16} fullRadius aria-label="Round" />
      <Live page={2} pageCount={16} joined aria-label="Joined" />
    </div>
  ),
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

const noop = () => {}
const select = <Button size="x-small" appearance="neutral" visualStyle="stroke" trailingIcon={<Icon name="arrow-down-s-line" size={20} />} onClick={noop}>7 / page</Button>
const box = (element: Element) => element.getBoundingClientRect()

export const Matrix: Story = {
  name: 'Figma Matrix · types',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => (
    <div className="pagination-story-figma">
      <Pagination aria-label="Basic" page={2} pageCount={16} onPageChange={noop} trailingContent={select} />
      <Pagination aria-label="Full radius" page={2} pageCount={16} onPageChange={noop} trailingContent={select} fullRadius />
      <Pagination aria-label="Group" page={2} pageCount={16} onPageChange={noop} trailingContent={select} joined />
      <Pagination aria-label="Only numbers" page={2} pageCount={16} onPageChange={noop} showFirstLast={false} showPreviousNext={false} showPageLabel={false} />
      <Pagination aria-label="Joined, only numbers" page={9} pageCount={16} onPageChange={noop} showFirstLast={false} showPreviousNext={false} showPageLabel={false} joined />
      <Pagination aria-label="First page" page={1} pageCount={5} onPageChange={noop} />
      <Pagination aria-label="Last page" page={1204} pageCount={1204} onPageChange={noop} joined />
      <Pagination aria-label="One page" page={1} pageCount={1} onPageChange={noop} />
    </div>
  ),
  play: async ({ canvas, step }) => {
    const nav = (name: string) => canvas.getByRole('navigation', { name })
    await step('Figma sizes', async () => {
      for (const name of ['Basic', 'Full radius']) {
        const cells = within(nav(name)).getAllByRole('button').slice(0, 10)
        await expect(box(nav(name)).height).toBe(32)
        await expect(cells.every((cell) => box(cell).width === 32 && box(cell).height === 32)).toBe(true)
        await expect(box(within(nav(name)).getByRole('list')).width).toBe(432)
        // In the middle, like the frame of 1104 px in Figma.
        await expect(box(cells[0]!).left - box(nav(name)).left).toBe(336)
      }
      const joined = within(nav('Group')).getByRole('list')
      await expect([box(joined).width, box(joined).height]).toEqual([440, 32])
    })
    await step('The current page, and the gap', async () => {
      const basic = within(nav('Basic'))
      const current = basic.getByRole('button', { current: 'page' })
      await expect(current).toHaveAccessibleName('Page 2')
      await expect(getComputedStyle(current).color).not.toBe(getComputedStyle(basic.getByRole('button', { name: 'Page 3' })).color)
      await expect(basic.getByText('…').closest('li')).toHaveAttribute('aria-hidden', 'true')
    })
    await step('Nothing before the first page, or after the last', async () => {
      await expect(within(nav('First page')).getByRole('button', { name: 'Previous page' })).toHaveAttribute('aria-disabled', 'true')
      await expect(within(nav('First page')).getByRole('button', { name: 'Next page' })).not.toHaveAttribute('aria-disabled')
      await expect(within(nav('Last page')).getByRole('button', { name: 'Last page' })).toHaveAttribute('aria-disabled', 'true')
    })
    await step('Arrows that are off', async () => {
      await expect(within(nav('Only numbers')).queryByRole('button', { name: 'Next page' })).toBeNull()
      await expect(within(nav('Only numbers')).queryByText('Page 2 of 16')).not.toBeVisible()
    })
  },
}

export const ThemeSurfaces: Story = {
  name: 'Theme surfaces',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => (
    <div className="pagination-story-themes">
      {(['light', 'dark'] as const).map((mode) => (
        <div key={mode} data-color-scope="" data-color-mode={mode} data-color-brand="blue" data-color-neutral="slate" className="pagination-story-theme">
          <Pagination aria-label={`Basic, ${mode}`} page={1} pageCount={16} onPageChange={noop} trailingContent={select} />
          <Pagination aria-label={`Round, ${mode}`} page={8} pageCount={16} onPageChange={noop} fullRadius />
          <Pagination aria-label={`Joined, ${mode}`} page={16} pageCount={16} onPageChange={noop} joined />
        </div>
      ))}
    </div>
  ),
}

export const Widths: Story = {
  name: 'Narrow places',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => (
    <div className="pagination-story-widths">
      {[288, 600].flatMap((width) => [false, true].map((joined) => (
        <div key={`${width}${joined}`} style={{ inlineSize: width }}>
          <Pagination aria-label={`${width}${joined ? ' joined' : ''}`} page={2} pageCount={16} onPageChange={noop} joined={joined} trailingContent={select} />
        </div>
      )))}
      <div style={{ inlineSize: 288 }}>
        <Pagination aria-label="Only numbers" page={2} pageCount={16} onPageChange={noop} showFirstLast={false} showPreviousNext={false} showPageLabel={false} joined />
      </div>
      <div style={{ inlineSize: 600 }}><Pagination aria-label="Long" page={1200} pageCount={98304} onPageChange={noop} joined /></div>
      <div style={{ inlineSize: 700 }}><Pagination aria-label="Long, wider" page={1200} pageCount={98304} onPageChange={noop} joined /></div>
    </div>
  ),
  play: async ({ canvas, step }) => {
    await step('Nothing is wider than its place', async () => {
      for (const nav of canvas.getAllByRole('navigation')) {
        await expect(box(within(nav).getByRole('list')).width, nav.getAttribute('aria-label')!).toBeLessThanOrEqual(box(nav).width)
      }
    })
    await step('The joined border fits the cells, and stays in the middle', async () => {
      for (const name of ['288 joined', '600 joined', 'Only numbers', 'Long', 'Long, wider']) {
        const nav = canvas.getByRole('navigation', { name })
        const list = within(nav).getByRole('list')
        const cells = [...list.children].filter((item) => item.checkVisibility()).map(box)
        await expect(cells[0]!.left, name).toBeCloseTo(box(list).left, 0)
        await expect(cells.at(-1)!.right, name).toBeCloseTo(box(list).right, 0)
        await expect(cells.every((cell) => cell.height === 32), name).toBe(true)
        await expect(box(list).left - box(nav).left, name).toBeCloseTo(box(nav).right - box(list).right, 0)
      }
    })
    await step('On a phone the text takes the place of the numbers', async () => {
      const phone = within(canvas.getByRole('navigation', { name: '288' }))
      await expect(phone.queryByRole('button', { name: 'Page 3' })).toBeNull()
      await expect(phone.getAllByText('Page 2 of 16').filter((element) => element.checkVisibility())).toHaveLength(1)
      // Without them there is no way to another page.
      await expect(within(canvas.getByRole('navigation', { name: 'Only numbers' })).getByRole('button', { name: 'Next page' })).toBeVisible()
    })
  },
}

const chosen = fn()

export const Keyboard: Story = {
  name: 'Focus and clicks',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <Live page={14} pageCount={16} onPageChange={chosen} />,
  play: async ({ canvas, userEvent, step }) => {
    chosen.mockClear()
    const button = (name: string) => canvas.getByRole('button', { name })
    await step('Next keeps the focus, also on the last page', async () => {
      button('Next page').focus()
      await userEvent.keyboard('{Enter}{Enter}')
      await expect(chosen).toHaveBeenLastCalledWith(16)
      await expect(button('Next page')).toHaveFocus()
      await expect(button('Next page')).toHaveAttribute('aria-disabled', 'true')
      await userEvent.keyboard('{Enter}')
      await expect(chosen).toHaveBeenCalledTimes(2)
    })
    await step('A number keeps the focus when the numbers move', async () => {
      await userEvent.click(button('Page 13'))
      await userEvent.click(button('Page 12'))
      await expect(button('Page 12')).toHaveFocus()
      await expect(button('Page 12')).toHaveAttribute('aria-current', 'page')
      await expect(canvas.getByRole('status')).toHaveTextContent('Page 12 of 16')
    })
    await step('The current page does nothing', async () => {
      chosen.mockClear()
      await userEvent.click(button('Page 12'))
      await expect(chosen).not.toHaveBeenCalled()
    })
  },
}

/** Stands for a router: it changes the page without loading it again. */
const RouterLink = ({ children, onClick, ...props }: AdsLinkProps) => (
  <a data-router {...props} onClick={(event) => { event.preventDefault(); onClick?.(event) }}>{children}</a>
)
const href = (page: number) => `/members?page=${page}`

export const RouterLinks: Story = {
  name: 'Router links',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <AdsProvider linkComponent={RouterLink}><Live page={8} pageCount={9} getHref={href} onPageChange={chosen} /></AdsProvider>,
  play: async ({ canvas, step }) => {
    chosen.mockClear()
    const link = (name: string) => canvas.getByRole('link', { name })
    await expect(link('Next page')).toHaveAttribute('data-router')
    await step('Next stops being a link on the last page, so focus goes to that page', async () => {
      link('Next page').focus()
      link('Next page').click()
      await waitFor(() => expect(link('Page 9')).toHaveFocus())
      await expect(link('Next page')).not.toHaveAttribute('href')
      await expect(link('Next page')).toHaveAttribute('aria-disabled', 'true')
    })
    await step('A click for a new tab does not change this one', async () => {
      chosen.mockClear()
      link('Page 5').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true }))
      await expect(chosen).not.toHaveBeenCalled()
    })
  },
}

export const Mirror: Story = {
  name: 'Right to left',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div dir="rtl" className="pagination-story-stack">
    <Pagination page={2} pageCount={16} onPageChange={noop} trailingContent={select} />
    <Pagination page={2} pageCount={16} onPageChange={noop} joined aria-label="Joined" />
  </div>,
}

export const Contract: Story = {
  name: 'Usage warnings and cells',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <p>Checks the messages for wrong use, and which pages show.</p>,
  play: async ({ step }) => {
    const good = { page: 1, pageCount: 3, onPageChange: noop }
    const says = (props: Parameters<typeof getPaginationIssues>[0], message: RegExp) => expect(getPaginationIssues({ ...good, ...props }).join(' ')).toMatch(message)
    await step('Messages', async () => {
      await expect(getPaginationIssues(good)).toEqual([])
      await says({ pageCount: 0 }, /needs pageCount/)
      await says({ pageCount: 2.5 }, /needs pageCount/)
      await says({ page: 4 }, /shows the nearest one/)
      await says({ page: 0 }, /shows the nearest one/)
      await says({ onPageChange: undefined }, /needs getHref/)
      await says({ joined: true, fullRadius: true }, /fullRadius is ignored/)
      await says({ pageLabel: 'Pages' }, /pageLabel needs/)
      await says({ itemLabel: 'Page' }, /itemLabel needs/)
    })
    await step('Always seven cells from eight pages on', async () => {
      const show = (page: number, count: number) => getCells(page, count).map((cell) => (typeof cell === 'number' ? cell : '…')).join(' ')
      await expect(show(2, 16)).toBe('1 2 3 4 5 … 16')
      await expect(show(4, 16)).toBe('1 2 3 4 5 … 16')
      await expect(show(5, 16)).toBe('1 … 4 5 6 … 16')
      await expect(show(12, 16)).toBe('1 … 11 12 13 … 16')
      await expect(show(13, 16)).toBe('1 … 12 13 14 15 16')
      await expect(show(3, 7)).toBe('1 2 3 4 5 6 7')
      for (let page = 1; page <= 8; page += 1) await expect(getCells(page, 8)).toHaveLength(7)
    })
    await step('Wrong numbers show the nearest page', async () => {
      await expect([toPageCount(0), toPageCount(undefined), toPageCount(4.7), toPageCount(Infinity)]).toEqual([1, 1, 4, 1])
      await expect([toPage(9, 4), toPage(-1, 4), toPage(undefined, 4), toPage(2.9, 4)]).toEqual([4, 1, 1, 2])
    })
  },
}
