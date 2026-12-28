import { useState } from 'react'
import type { ComponentType } from 'react'
import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect, fn, screen, waitFor, within } from 'storybook/test'
import { Button, ButtonGroup, ButtonGroupItem, FilterBar, FilterSearch, Icon, IconButton } from '@joseebasanta/agentic-design-system'
import type { DateRange, FilterBarProps } from '@joseebasanta/agentic-design-system'
import { getFilterBarIssues, getFilterSearchIssues } from './FilterBar.contract'
import { CalendarFilters, TransactionTable } from './examples'
import './FilterBar.stories.css'

function Search({ label = 'Search', shortcut, start = '' }: { label?: string; shortcut?: string; start?: string }) {
  const [query, setQuery] = useState(start)
  return <FilterSearch label={label} placeholder="Search..." shortcut={shortcut} value={query} onChange={(event) => setQuery(event.target.value)} />
}
const small = { size: 'small', appearance: 'neutral', visualStyle: 'stroke' } as const
const filterButton = <Button {...small} leadingIcon={<Icon name="filter-3-fill" size={20} />} onClick={fn()}>Filter</Button>
const settings = <IconButton {...small} icon={<Icon name="settings-2-line" size={20} />} aria-label="Calendar settings" onClick={fn()} />
const dates = <>
  <Button {...small} onClick={fn()}>Today</Button>
  <ButtonGroup aria-label="Dates">
    <ButtonGroupItem trailingIcon={<Icon name="arrow-down-s-line" />} onClick={fn()}>Last 7 days</ButtonGroupItem>
    <ButtonGroupItem leadingIcon={<Icon name="calendar-line" />} onClick={fn()}>Aug 04 - Aug 11 2023</ButtonGroupItem>
  </ButtonGroup>
</>

const meta = {
  title: 'Components/FilterBar/FilterBar',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-filterbar',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'forms'],
  component: FilterBar,
  parameters: { layout: 'padded' },
  args: { 'aria-label': 'Filter the calendar', children: dates, search: <Search />, actions: <>{filterButton}{settings}</> },
  argTypes: {
    'aria-label': { control: 'text' },
    children: { control: false },
    search: { control: false },
    actions: { control: false },
    ref: { control: false },
  },
} satisfies Meta<typeof FilterBar>
export default meta
type Story = StoryObj<typeof meta>
type Context = StoryContext<FilterBarProps>

/** What people change most at the start, the search field and more filters at the end. */
export const Playground: Story = { tags: ['!manifest'] }

const gallery = { layout: 'padded', controls: { disable: true } }

const transactions = [
  { id: '1', name: 'Apex Software', amount: 4200 },
  { id: '2', name: 'Blue Bottle Coffee', amount: -18.4 },
  { id: '3', name: 'Catalyst Studio', amount: 1250 },
  { id: '4', name: 'City Transport', amount: -32 },
  { id: '5', name: 'Phoenix Hosting', amount: -96.5 },
]

/** Above a table, each change works at once. Put the views at the start and sorting at the end. Copy `examples/TransactionTable.tsx`: it is an example, not a package export. */
export const Table: Story = {
  name: 'Filter a table',
  parameters: gallery,
  render: () => <TransactionTable transactions={transactions} />,
}

function CalendarDemo() {
  const [range, setRange] = useState<DateRange>({ start: '2024-02-05', end: '2024-02-11' })
  const [query, setQuery] = useState('')
  return <CalendarFilters today="2024-02-11" range={range} onRangeChange={setRange} query={query} onQueryChange={setQuery} />
}

/** Above a calendar, put the dates at the start: today, a common period, then exact days. Copy `examples/CalendarFilters.tsx`: it is an example, not a package export. */
export const Calendar: Story = {
  name: 'Choose the dates of a calendar',
  parameters: gallery,
  render: () => <CalendarDemo />,
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

const views = <ButtonGroup aria-label="Show">
  <ButtonGroupItem aria-pressed onClick={fn()}>All</ButtonGroupItem>
  <ButtonGroupItem aria-pressed={false} onClick={fn()}>Income</ButtonGroupItem>
  <ButtonGroupItem aria-pressed={false} onClick={fn()}>Expenses</ButtonGroupItem>
</ButtonGroup>
const sort = <Button {...small} leadingIcon={<Icon name="sort-desc" size={20} />} trailingIcon={<Icon name="arrow-down-s-line" size={20} />} onClick={fn()}>Sort by</Button>

export const TypeMatrix: Story = {
  name: 'Figma Matrix · types',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="filter-bar-story-figma">
    <FilterBar aria-label="Calendar" search={<Search shortcut="⌘1" />} actions={<>{filterButton}{settings}</>}>{dates}</FilterBar>
    <FilterBar aria-label="Table" search={<Search shortcut="⌘1" />} actions={<>{filterButton}{settings}{sort}</>}>{views}</FilterBar>
    <FilterBar aria-label="Typed" search={<Search start="Coffee" shortcut="⌘1" />}>{views}</FilterBar>
    <FilterBar aria-label="No search" actions={filterButton} />
    <FilterBar aria-label="Only search" search={<Search />} />
  </div>,
  play: async ({ canvas, step }: Context) => {
    const bar = (name: string) => canvas.getByRole('search', { name })
    await step('One row of 36 px, with the end at the edge', async () => {
      for (const name of ['Calendar', 'Table', 'No search', 'Only search']) await expect(bar(name).offsetHeight).toBe(36)
      const box = bar('Calendar').getBoundingClientRect()
      await expect(Math.round(within(bar('Calendar')).getByRole('button', { name: 'Calendar settings' }).getBoundingClientRect().right)).toBe(Math.round(box.right))
      await expect(Math.round(within(bar('No search')).getByRole('button').getBoundingClientRect().right)).toBe(Math.round(box.right))
      await expect(bar('Calendar').querySelector<HTMLElement>('.ads-filter-search')!.offsetWidth).toBe(300)
    })
    await step('The keys make room for the clear button', async () => {
      await expect(bar('Calendar').querySelector('kbd')).toHaveTextContent('⌘1')
      await expect(bar('Typed').querySelector('kbd')).toBeNull()
      await expect(within(bar('Typed')).getByRole('button', { name: 'Clear search' })).toBeVisible()
    })
  },
}

export const Phone: Story = {
  name: 'Wrap on a phone',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="filter-bar-story-phone">
    <FilterBar aria-label="Calendar" search={<Search label="Search meetings" />} actions={<>{filterButton}{settings}</>}>{dates}</FilterBar>
  </div>,
  play: async ({ canvas }: Context) => {
    const bar = canvas.getByRole('search')
    await expect(bar.scrollWidth).toBeLessThanOrEqual(bar.clientWidth)
    const field = bar.querySelector('.ads-filter-search')!.getBoundingClientRect()
    await expect(Math.round(field.left)).toBe(Math.round(bar.getBoundingClientRect().left))
    await expect(Math.round(field.top)).toBe(Math.round(canvas.getByRole('button', { name: 'Filter' }).getBoundingClientRect().top))
  },
}

export const Themes: Story = {
  name: 'Use readable colors in every theme',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="filter-bar-story-themes">{([['light', 'blue', 'gray'], ['light', 'orange', 'slate'], ['dark', 'blue', 'gray'], ['dark', 'sky', 'slate']] as const).map(([mode, brand, neutral]) =>
    <div key={mode + brand} data-color-scope="" data-color-mode={mode} data-color-brand={brand} data-color-neutral={neutral} className="filter-bar-story-theme">
      <FilterBar aria-label={`${mode} ${brand}`} search={<Search shortcut="⌘1" start={brand === 'blue' ? '' : 'Coffee'} />} actions={filterButton}>{views}</FilterBar>
    </div>)}</div>,
}

export const TableTest: Story = {
  name: 'Search, show and sort a table',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <TransactionTable transactions={transactions} />,
  play: async ({ canvas, userEvent, step }: Context) => {
    const field = canvas.getByRole('searchbox', { name: 'Search transactions' })
    const names = () => canvas.getAllByRole('row').slice(1).map((row) => row.querySelector('td')!.textContent)
    await step('Typing filters, and the page says how much is left', async () => {
      await userEvent.keyboard('{Control>}k{/Control}')
      await expect(field).toHaveFocus()
      await userEvent.keyboard('co')
      await expect(names()).toEqual(['Blue Bottle Coffee'])
      await expect(canvas.getByText('1 of 5 transactions')).toHaveAttribute('role', 'status')
      await userEvent.keyboard('xyz')
      await expect(canvas.getByText(/No transactions found/)).toBeVisible()
    })
    await step('Clearing keeps the focus in the field', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Clear search' }))
      await expect(field).toHaveValue('')
      await expect(field).toHaveFocus()
      await expect(names()).toHaveLength(5)
    })
    await step('A view and an order', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Expenses' }))
      await expect(canvas.getByRole('button', { name: 'Expenses' })).toHaveAttribute('aria-pressed', 'true')
      await userEvent.click(canvas.getByRole('button', { name: 'Sort by: Name' }))
      await waitFor(() => expect(screen.getByRole('menuitem', { name: 'Highest amount' })).toBeVisible())
      await userEvent.click(screen.getByRole('menuitem', { name: 'Highest amount' }))
      await expect(names()).toEqual(['Blue Bottle Coffee', 'City Transport', 'Phoenix Hosting'])
    })
  },
}

export const CalendarTest: Story = {
  name: 'Change the dates',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <CalendarDemo />,
  play: async ({ canvas, userEvent }: Context) => {
    await expect(canvas.getByRole('button', { name: 'Last 7 days' })).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Last 7 days' }))
    await waitFor(() => expect(screen.getByRole('menuitem', { name: 'Last 30 days' })).toBeVisible())
    await userEvent.click(screen.getByRole('menuitem', { name: 'Last 30 days' }))
    await expect(canvas.getByRole('button', { name: 'Last 30 days' })).toHaveFocus()
    await userEvent.click(canvas.getByRole('button', { name: 'Today' }))
    await expect(canvas.getByRole('button', { name: 'Today' })).toHaveAttribute('aria-pressed', 'true')
    await expect(canvas.getByRole('button', { name: 'Period' })).toBeVisible()
  },
}

export const Contract: Story = {
  name: 'Mistakes in untyped code',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => {
    const Untyped = FilterBar as unknown as ComponentType<Record<string, unknown>>
    return <Untyped aria-label="Untyped" type="table">Text</Untyped>
  },
  play: async ({ canvas }: Context) => {
    await expect(canvas.getByRole('search')).not.toHaveAttribute('type')
    await expect(getFilterBarIssues({ 'aria-label': 'Filter transactions', children: 'x' })).toEqual([])
    await expect(getFilterBarIssues({ 'aria-labelledby': 'heading', search: 'x' })).toEqual([])
    await expect(getFilterBarIssues({})).toEqual([expect.stringContaining('aria-label'), expect.stringContaining('is empty')])
    await expect(getFilterBarIssues({ 'aria-label': 'x', actions: 'x', type: 'table' })).toEqual([expect.stringContaining('type is ignored')])
    await expect(getFilterSearchIssues({ label: 'Search', value: '', onChange: fn() })).toEqual([])
    await expect(getFilterSearchIssues({ label: ' ' })).toEqual([expect.stringContaining('needs a label'), expect.stringContaining('value and onChange')])
  },
}
