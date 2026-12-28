import { StrictMode, useRef, useState } from 'react'
import type { ComponentType } from 'react'
import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect, fn, screen, waitFor, within } from 'storybook/test'
import {
  Button, Checkbox, FilterBar, FilterGroup, FilterItem, FilterPanel, FilterSearch, FilterSection, Icon,
} from '@joseebasanta/agentic-design-system'
import type { FilterPanelProps } from '@joseebasanta/agentic-design-system'
import { argTableFromDefaults } from '../../storybook/argTable'
import {
  getFilterGroupIssues, getFilterItemIssues, getFilterPanelIssues, getFilterSectionIssues, getFilterSectionPartIssues,
} from './FilterPanel.contract'
import { filterPanelDefaults } from './FilterPanel.defaults'
import { clearAndApply, FigmaPanel, filters, quietFooter } from './FilterPanel.fixtures'
import { noFilters, TransactionFilters } from './examples'
import './FilterPanel.stories.css'

const defaultTables = argTableFromDefaults(filterPanelDefaults)
const small = { size: 'small', appearance: 'neutral', visualStyle: 'stroke' } as const

const meta = {
  title: 'Components/FilterPanel/FilterPanel',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-filterpanel',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'forms'],
  component: FilterPanel,
  parameters: { layout: 'padded' },
  args: {
    'aria-label': 'Filter transactions',
    inline: true,
    section: 'accounts',
    onSectionChange: fn(),
    onApply: fn(),
    footer: clearAndApply,
    items: <>
      <FilterItem value="accounts" leadingIcon={<Icon name="bank-line" />}>Accounts</FilterItem>
      <FilterItem value="amount" leadingIcon={<Icon name="money-dollar-circle-line" />}>Amount</FilterItem>
    </>,
    children: <>
      <FilterSection value="accounts" title="Accounts" leadingIcon={<Icon name="bank-line" />}>
        <FilterGroup aria-label="Accounts"><Checkbox label="Checking" defaultChecked /><Checkbox label="Payroll" /><Checkbox label="Savings" /></FilterGroup>
      </FilterSection>
      <FilterSection value="amount" title="Amount" leadingIcon={<Icon name="money-dollar-circle-line" />}>
        <FilterGroup title="Direction"><Checkbox label="Money in" /><Checkbox label="Money out" /></FilterGroup>
      </FilterSection>
    </>,
  },
  argTypes: {
    'aria-label': { control: 'text' },
    section: { control: 'inline-radio', options: ['accounts', 'amount'] },
    inline: { control: false, table: defaultTables.inline },
    align: { control: false, table: defaultTables.align },
    open: { control: false },
    onOpenChange: { control: false },
    onSectionChange: { control: false },
    onApply: { control: false },
    anchor: { control: false },
    items: { control: false },
    children: { control: false },
    footer: { control: false },
    ref: { control: false },
  },
} satisfies Meta<typeof FilterPanel>
export default meta
type Story = StoryObj<typeof meta>
type Context = StoryContext<FilterPanelProps>

const gallery = { layout: 'padded', controls: { disable: true } }
const framed = { ...gallery, docs: { story: { inline: false, height: '620px' } } }

/** The panel in the page, with `inline`. Usually it opens next to a button, as in the example below. */
export const Playground: Story = {
  tags: ['!manifest'],
  render: function Render(args: FilterPanelProps) {
    const [section, setSection] = useState<string>()
    return <FilterPanel {...args} section={section ?? args.section} onSectionChange={setSection} />
  },
}

const customers = ['Arthur Taylor', 'Emma Wright', 'James Brown', 'Laura Perez', 'Matthew Johnson', 'Sophia Williams', 'Wei Chen']
const applied = fn()

function TransactionsDemo() {
  const [value, setValue] = useState(noFilters)
  const [query, setQuery] = useState('')
  return (
    <FilterBar aria-label="Find transactions"
      search={<FilterSearch label="Search transactions" value={query} onChange={(event) => setQuery(event.target.value)} />}
      actions={<TransactionFilters customers={customers} value={value} onApply={(next) => { applied(next); setValue(next) }} />} />
  )
}

/** Choices are a draft until people press Apply, and the button shows how many filters are on. Copy `examples/TransactionFilters.tsx`: it is an example, not a package export. */
export const Transactions: Story = {
  name: 'Filter transactions',
  parameters: framed,
  render: () => <TransactionsDemo />,
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

const tab = (name: string | RegExp) => screen.getByRole('tab', { name })

export const BlockMatrix: Story = {
  name: 'Figma Matrix · blocks',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="filter-panel-story-figma">
    <FigmaPanel label="Customers block" start="customers" only="customers" />
    <FigmaPanel label="Amount block" start="amount" only="amount" badges />
  </div>,
  play: async ({ canvas, step }: Context) => {
    const panel = canvas.getByRole('group', { name: 'Customers block' })
    await step('The Figma sizes', async () => {
      const height = (selector: string) => panel.querySelector<HTMLElement>(selector)!.offsetHeight
      await expect(panel.offsetWidth).toBe(696)
      await expect(panel.querySelector<HTMLElement>('.ads-filter-panel__items')!.offsetWidth).toBe(224)
      await expect(height('.ads-filter-item')).toBe(36)
      await expect(height('.ads-filter-section:not(.ads-filter-section--away) .ads-filter-section__header')).toBe(52)
      await expect(height('.ads-filter-section__search')).toBe(44)
      await expect(height('.ads-filter-panel__footer')).toBe(68)
      await expect(panel.offsetHeight).toBe(440)
      await expect(canvas.getByRole('group', { name: 'Amount block' }).offsetHeight).toBe(536)
    })
    await step('Tabs with their section', async () => {
      const list = within(panel).getByRole('tablist')
      await expect(list).toHaveAttribute('aria-orientation', 'vertical')
      const on = within(list).getByRole('tab', { name: 'Customers' })
      await expect(on).toHaveAttribute('aria-selected', 'true')
      await expect(within(panel).getAllByRole('tabpanel')).toHaveLength(1)
      await expect(within(panel).getByRole('tabpanel', { name: 'Customers' })).toHaveAttribute('id', on.getAttribute('aria-controls'))
      await expect(canvas.getByRole('tab', { name: 'Customers 2' })).toBeVisible()
    })
  },
}

export const Phone: Story = {
  name: 'A row of filters on a phone',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="filter-panel-story-phone"><FigmaPanel label="Phone" start="accounts" badges /></div>,
  play: async ({ canvas, userEvent }: Context) => {
    const list = canvas.getByRole('tablist')
    await waitFor(() => expect(list).toHaveAttribute('aria-orientation', 'horizontal'))
    canvas.getByRole('tab', { name: 'Accounts' }).focus()
    await userEvent.keyboard('{ArrowRight}')
    await expect(canvas.getByRole('tab', { name: 'Date' })).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    await expect(canvas.getByRole('tabpanel', { name: /Customers/ })).toBeVisible()
    const on = canvas.getByRole('tab', { selected: true }).getBoundingClientRect()
    await expect(on.left).toBeGreaterThanOrEqual(list.getBoundingClientRect().left)
    await expect(on.right).toBeLessThanOrEqual(list.getBoundingClientRect().right)
    const panel = list.closest<HTMLElement>('.ads-filter-panel')!
    await expect(panel.scrollWidth).toBeLessThanOrEqual(panel.clientWidth)
  },
}

export const Themes: Story = {
  name: 'Use readable colors in every theme',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="filter-panel-story-themes">{([['light', 'blue', 'gray', 'customers'], ['light', 'orange', 'slate', 'amount'], ['dark', 'blue', 'gray', 'customers'], ['dark', 'sky', 'slate', 'amount']] as const).map(([mode, brand, neutral, start]) =>
    <div key={mode + brand} data-color-scope="" data-color-mode={mode} data-color-brand={brand} data-color-neutral={neutral} className="filter-panel-story-theme">
      <FigmaPanel label={`${mode} ${brand}`} start={start} badges footer={quietFooter} />
    </div>)}</div>,
}

export const Flow: Story = {
  name: 'Choose, apply and leave a draft',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <StrictMode><div className="filter-panel-story-flow"><TransactionsDemo /></div></StrictMode>,
  play: async ({ canvas, userEvent, step }: Context) => {
    applied.mockClear()
    const button = () => canvas.getByText(/^Filter/).closest('button')!
    const dialog = () => screen.getByRole<HTMLDialogElement>('dialog', { name: 'Filter transactions' })
    const isClosed = () => expect(screen.queryByRole('dialog')).toBeNull()
    await step('It opens next to the button, and focus starts on the filter that is on', async () => {
      await userEvent.click(button())
      await expect(button()).toHaveAttribute('aria-expanded', 'true')
      await expect(tab('Date')).toHaveFocus()
      await waitFor(() => expect(dialog().getAnimations()).toHaveLength(0))
      if (window.innerWidth >= 1000) {
        const box = dialog().getBoundingClientRect()
        await expect(Math.round(box.right)).toBe(Math.round(button().getBoundingClientRect().right))
        await expect(Math.round(box.top - button().getBoundingClientRect().bottom)).toBe(16)
      }
    })
    const height = dialog().offsetHeight
    await step('Arrow keys, Home and End show the filters', async () => {
      await userEvent.keyboard('{ArrowDown}')
      await expect(tab('Customers')).toHaveFocus()
      await expect(screen.getByRole('tabpanel', { name: 'Customers' })).toBeVisible()
      await userEvent.keyboard('{ArrowUp}{ArrowUp}')
      await expect(tab('Amount')).toHaveAttribute('aria-selected', 'true')
      await userEvent.keyboard('{Home}{End}')
      await expect(tab('Amount')).toHaveFocus()
      await userEvent.click(tab('Customers'))
    })
    await step('The panel keeps its height', () => expect(dialog().offsetHeight).toBe(height))
    await step('Enter in the search field does not apply', async () => {
      await userEvent.type(screen.getByRole('searchbox', { name: 'Search customers' }), 'emma{Enter}')
      await expect(applied).not.toHaveBeenCalled()
      await expect(screen.getAllByRole('checkbox')).toHaveLength(1)
      await userEvent.click(screen.getByRole('checkbox', { name: 'Emma Wright' }))
      await expect(tab('Customers 1')).toBeVisible()
    })
    await step('Escape leaves the draft', async () => {
      await userEvent.keyboard('{Escape}')
      await isClosed()
      await expect(button()).toHaveFocus()
      await expect(applied).not.toHaveBeenCalled()
      await userEvent.click(button())
      await expect(tab('Customers')).toBeInTheDocument()
    })
    await step('Enter in a field applies and closes', async () => {
      await userEvent.click(tab('Amount'))
      await userEvent.click(screen.getByRole('checkbox', { name: 'Money in' }))
      await userEvent.type(screen.getByRole('textbox', { name: /At least/ }), '50{Enter}')
      await isClosed()
      await expect(applied).toHaveBeenCalledTimes(1)
      await expect(applied).toHaveBeenLastCalledWith({ ...noFilters, directions: ['Money in'], atLeast: '50' })
      await expect(button()).toHaveTextContent('Filter (2)')
      await expect(button()).toHaveFocus()
    })
    await step('Clear all empties the draft, and Apply uses it', async () => {
      await userEvent.click(button())
      await userEvent.click(screen.getByText('Clear all'))
      await expect(tab('Amount')).toBeInTheDocument()
      await userEvent.click(screen.getByText('Apply'))
      await isClosed()
      await expect(applied).toHaveBeenLastCalledWith(noFilters)
    })
    await step('A click outside closes it', async () => {
      await userEvent.click(button())
      await userEvent.click(tab('Date'))
      await userEvent.click(dialog())
      await isClosed()
      await userEvent.click(button())
    })
  },
}

export const Placement: Story = {
  name: 'Stay in the window',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: function Render() {
    const anchor = useRef<HTMLButtonElement>(null)
    const [open, setOpen] = useState(true)
    const [section, setSection] = useState('long')
    return <div className="filter-panel-story-page" dir="rtl">
      <div className="filter-panel-story-spot" style={{ left: 100, top: 800 }}>
        <Button {...small} ref={anchor} aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>Low on the page</Button>
      </div>
      <FilterPanel aria-label="Long" anchor={anchor} open={open} onOpenChange={setOpen} section={section} onSectionChange={setSection} footer={clearAndApply}
        items={<>
          <FilterItem value="long" leadingIcon={<Icon name="bank-line" />}>A filter with a name on two lines</FilterItem>
          <FilterItem value="short" leadingIcon={<Icon name="calendar-line" />}>Short</FilterItem>
        </>}>
        <FilterSection value="long" title="A long title also continues on the next line instead of being cut off at the end" leadingIcon={<Icon name="bank-line" />}>
          <FilterGroup aria-label="Accounts">{Array.from({ length: 30 }, (_, index) => <Checkbox key={index} label={`Account ${index + 1}`} />)}</FilterGroup>
        </FilterSection>
        <FilterSection value="short" title="Short"><FilterGroup><Checkbox label="One" /></FilterGroup></FilterSection>
      </FilterPanel>
    </div>
  },
  play: async ({ step, userEvent }: Context) => {
    const dialog = screen.getByRole('dialog')
    await waitFor(() => expect(dialog.getAnimations()).toHaveLength(0))
    await step('It opens above when there is no room below, at the other side in right-to-left', async () => {
      const button = screen.getByText('Low on the page').closest('button')!.getBoundingClientRect()
      const box = dialog.getBoundingClientRect()
      await expect(box.bottom).toBeLessThanOrEqual(window.innerHeight - 16)
      if (window.innerHeight >= 800) await expect(Math.round(button.top - box.bottom)).toBe(16)
      if (window.innerWidth >= 1000) await expect(Math.round(box.left)).toBe(Math.round(button.left))
    })
    await step('A long list scrolls between the header and the footer', async () => {
      await expect(dialog.offsetHeight).toBe(536)
      const last = screen.getByRole('checkbox', { name: 'Account 30' })
      last.focus()
      await expect(last.getBoundingClientRect().bottom).toBeLessThan(dialog.querySelector('.ads-filter-panel__footer')!.getBoundingClientRect().top)
      tab(/A filter/).focus()
      await userEvent.keyboard('{ArrowDown}')
      await expect(tab('Short')).toHaveAttribute('aria-selected', 'true')
      await expect(dialog.offsetHeight).toBe(536)
      await userEvent.keyboard('{ArrowUp}')
    })
  },
}

export const Contract: Story = {
  name: 'Mistakes in untyped code',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => {
    const Untyped = FilterPanel as unknown as ComponentType<Record<string, unknown>>
    const UntypedItem = FilterItem as unknown as ComponentType<Record<string, unknown>>
    return <Untyped inline aria-label="Untyped" section="date" onSectionChange={fn()} onSubmit={fn()} items={<UntypedItem value="date" active href="/date">Date</UntypedItem>}>
      <FilterSection value="date" title="Date" />
    </Untyped>
  },
  play: async ({ canvas }: Context) => {
    await expect(canvas.getByRole('tab')).not.toHaveAttribute('href')
    await expect(canvas.getByRole('tab')).not.toHaveAttribute('active')
    const base = { 'aria-label': 'Filter', items: 'x', section: 'date', onSectionChange: fn() }
    await expect(getFilterPanelIssues({ ...base, inline: true })).toEqual([])
    await expect(getFilterPanelIssues({ ...base, open: false, onOpenChange: fn() })).toEqual([])
    await expect(getFilterPanelIssues({ ...base, inline: true, open: true })).toEqual([expect.stringContaining('open is ignored')])
    await expect(getFilterPanelIssues(base)).toEqual([expect.stringContaining('needs open and onOpenChange')])
    await expect(getFilterPanelIssues({ ...base, open: true, onSubmit: fn() })).toEqual([expect.stringContaining('needs onOpenChange'), expect.stringContaining('Use onApply')])
    await expect(getFilterPanelIssues({ inline: true })).toHaveLength(3)
    await expect(getFilterSectionIssues('date', ['date'], ['date'])).toEqual([])
    await expect(getFilterSectionIssues('data', ['date', 'amount'], ['date'])).toEqual([expect.stringContaining('none of the items'), expect.stringContaining('no FilterSection for amount')])
    await expect(getFilterItemIssues({ children: 'Date', value: 'date' }, true)).toEqual([])
    await expect(getFilterItemIssues({ active: true, href: '/x' }, false)).toHaveLength(5)
    await expect(getFilterSectionPartIssues({ title: 'Date', value: 'date' }, true)).toEqual([])
    await expect(getFilterSectionPartIssues({}, false)).toHaveLength(3)
    await expect(getFilterGroupIssues(true)).toEqual([])
    await expect(getFilterGroupIssues(false)).toHaveLength(1)
    await expect(filters).toHaveLength(5)
  },
}
