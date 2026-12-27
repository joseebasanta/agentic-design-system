import { useRef, useState } from 'react'
import {
  Badge, Button, Checkbox, DateRangePicker, FilterGroup, FilterItem, FilterPanel, FilterSearch, FilterSection, Icon, LinkButton, TextInput,
} from '@joseebasanta/agentic-design-system'
import type { DateRange } from '@joseebasanta/agentic-design-system'

export interface TransactionFilterValues {
  dates: DateRange | null
  customers: string[]
  directions: string[]
  atLeast: string
  noMoreThan: string
}

export const noFilters: TransactionFilterValues = { dates: null, customers: [], directions: [], atLeast: '', noMoreThan: '' }

interface TransactionFiltersProps {
  customers: string[]
  /** The filters the page uses now. */
  value: TransactionFilterValues
  /** Runs when people press Apply. */
  onApply: (value: TransactionFilterValues) => void
}

const directions = ['Money in', 'Money out']
const toggle = (list: string[], name: string) => (list.includes(name) ? list.filter((item) => item !== name) : [...list, name])

/** The Filter button of a list of transactions, with its panel. The list changes when people press Apply. */
export function TransactionFilters({ customers, value, onApply }: TransactionFiltersProps) {
  const button = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [section, setSection] = useState('date')
  const [query, setQuery] = useState('')
  // What people choose is a draft until they press Apply.
  const [draft, setDraft] = useState(value)
  const change = (part: Partial<TransactionFilterValues>) => setDraft((current) => ({ ...current, ...part }))

  function show() {
    // Opening starts from what is applied, so a draft that people left is gone.
    setDraft(value)
    setQuery('')
    setOpen(true)
  }

  const count = ({ dates, customers: names, directions: ways, atLeast, noMoreThan }: TransactionFilterValues) => ({
    date: dates ? 1 : 0,
    customers: names.length,
    amount: ways.length + [atLeast, noMoreThan].filter(Boolean).length,
  })
  const applied = Object.values(count(value)).reduce((sum, number) => sum + number, 0)
  const chosen = count(draft)
  const badge = (number: number) => number > 0 && <Badge size="small">{number}</Badge>
  const found = customers.filter((name) => name.toLowerCase().includes(query.trim().toLowerCase()))
  const allChosen = draft.customers.length === customers.length

  return (
    <>
      <Button ref={button} size="small" appearance="neutral" visualStyle="stroke" leadingIcon={<Icon name="filter-3-fill" size={20} />}
        aria-haspopup="dialog" aria-expanded={open} onClick={show}>
        {applied > 0 ? `Filter (${applied})` : 'Filter'}
      </Button>
      <FilterPanel aria-label="Filter transactions" anchor={button} open={open} onOpenChange={setOpen}
        section={section} onSectionChange={setSection} onApply={() => onApply(draft)}
        items={<>
          <FilterItem value="date" leadingIcon={<Icon name="calendar-line" />} badge={badge(chosen.date)}>Date</FilterItem>
          <FilterItem value="customers" leadingIcon={<Icon name="user-6-line" />} badge={badge(chosen.customers)}>Customers</FilterItem>
          <FilterItem value="amount" leadingIcon={<Icon name="money-dollar-circle-line" />} badge={badge(chosen.amount)}>Amount</FilterItem>
        </>}
        footer={<>
          <Button size="small" appearance="neutral" visualStyle="stroke" onClick={() => setDraft(noFilters)}>Clear all</Button>
          <Button size="small" type="submit">Apply</Button>
        </>}>
        <FilterSection value="date" title="Date" leadingIcon={<Icon name="calendar-line" />}
          actions={draft.dates && <LinkButton appearance="neutral" onClick={() => change({ dates: null })}>Clear</LinkButton>}>
          <DateRangePicker inline months={1} aria-label="Transaction dates" value={draft.dates} onValueChange={(dates) => change({ dates })} />
        </FilterSection>
        <FilterSection value="customers" title="Customers" leadingIcon={<Icon name="user-6-line" />}
          actions={<LinkButton appearance="neutral" onClick={() => change({ customers: allChosen ? [] : customers })}>{allChosen ? 'Clear' : 'Select all'}</LinkButton>}
          search={<FilterSearch label="Search customers" value={query} onChange={(event) => setQuery(event.target.value)} />}>
          <FilterGroup aria-label="Customers">
            {found.map((name) => (
              <Checkbox key={name} label={name} checked={draft.customers.includes(name)} onChange={() => change({ customers: toggle(draft.customers, name) })} />
            ))}
            {/* Always there, so screen readers notice when the text changes. */}
            <div role="status" className="ads-type-paragraph-sm">{found.length === 0 && `No customer matches “${query.trim()}”.`}</div>
          </FilterGroup>
        </FilterSection>
        <FilterSection value="amount" title="Amount" leadingIcon={<Icon name="money-dollar-circle-line" />}>
          <FilterGroup title="Direction">
            {directions.map((name) => (
              <Checkbox key={name} label={name} checked={draft.directions.includes(name)} onChange={() => change({ directions: toggle(draft.directions, name) })} />
            ))}
          </FilterGroup>
          <FilterGroup aria-label="Limits">
            <TextInput label="At least" sublabel="(USD)" inputMode="decimal" placeholder="0.00" value={draft.atLeast} onChange={(event) => change({ atLeast: event.target.value })} />
            <TextInput label="No more than" sublabel="(USD)" inputMode="decimal" placeholder="0.00" value={draft.noMoreThan} onChange={(event) => change({ noMoreThan: event.target.value })} />
          </FilterGroup>
        </FilterSection>
      </FilterPanel>
    </>
  )
}
