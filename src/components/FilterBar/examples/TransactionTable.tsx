import { useEffect, useRef, useState } from 'react'
import { Button, ButtonGroup, ButtonGroupItem, Dropdown, DropdownItem, FilterBar, FilterSearch, Icon } from '@joseebasanta/agentic-design-system'

interface Transaction {
  id: string
  name: string
  /** Below zero for an expense. */
  amount: number
}

const views = ['All', 'Income', 'Expenses'] as const
const orders = ['Name', 'Highest amount', 'Lowest amount'] as const

/** A table that changes while people type or choose. No Apply button, because the result is right below. */
export function TransactionTable({ transactions }: { transactions: Transaction[] }) {
  const [view, setView] = useState<(typeof views)[number]>('All')
  const [order, setOrder] = useState<(typeof orders)[number]>('Name')
  const [query, setQuery] = useState('')
  const [sorting, setSorting] = useState(false)
  const search = useRef<HTMLInputElement>(null)
  const sortButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      if (event.key !== 'k' || !(event.metaKey || event.ctrlKey)) return
      event.preventDefault()
      search.current?.focus()
    }
    window.addEventListener('keydown', focusSearch)
    return () => window.removeEventListener('keydown', focusSearch)
  }, [])

  const found = transactions
    .filter(({ name, amount }) => name.toLowerCase().includes(query.trim().toLowerCase())
      && (view === 'All' || (view === 'Income') === (amount > 0)))
    .sort((a, b) => (order === 'Name' ? a.name.localeCompare(b.name) : order === 'Highest amount' ? b.amount - a.amount : a.amount - b.amount))

  return (
    <div style={{ display: 'grid', gap: 'var(--ads-spacing-16)' }}>
      <FilterBar aria-label="Filter transactions"
        search={<FilterSearch ref={search} label="Search transactions" shortcut="⌘K" value={query} onChange={(event) => setQuery(event.target.value)} />}
        actions={
          <Button ref={sortButton} size="small" appearance="neutral" visualStyle="stroke" leadingIcon={<Icon name="sort-desc" size={20} />}
            aria-haspopup="menu" aria-expanded={sorting} onClick={() => setSorting(!sorting)}>
            {`Sort by: ${order}`}
          </Button>
        }>
        <ButtonGroup aria-label="Show">
          {views.map((name) => <ButtonGroupItem key={name} aria-pressed={view === name} onClick={() => setView(name)}>{name}</ButtonGroupItem>)}
        </ButtonGroup>
      </FilterBar>
      <Dropdown anchor={sortButton} align="end" open={sorting} onOpenChange={setSorting}>
        {orders.map((name) => <DropdownItem key={name} onClick={() => setOrder(name)}>{name}</DropdownItem>)}
      </Dropdown>
      {/* Screen readers hear how much is left after each change. */}
      <p role="status" className="ads-type-paragraph-sm" style={{ margin: 0, color: 'var(--ads-color-text-sub-600)' }}>
        {found.length === 0 ? 'No transactions found. Try other words or choose All.' : `${found.length} of ${transactions.length} transactions`}
      </p>
      <table className="ads-type-paragraph-sm" style={{ borderCollapse: 'collapse', color: 'var(--ads-color-text-strong-950)' }}>
        <thead><tr><th scope="col" style={{ textAlign: 'start' }}>Name</th><th scope="col" style={{ textAlign: 'end' }}>Amount</th></tr></thead>
        <tbody>
          {found.map(({ id, name, amount }) => (
            <tr key={id} style={{ borderBlockStart: '1px solid var(--ads-color-stroke-soft-200)' }}>
              <td style={{ paddingBlock: 'var(--ads-spacing-8)' }}>{name}</td>
              <td style={{ textAlign: 'end' }}>{amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
