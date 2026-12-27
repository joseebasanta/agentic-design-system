import type { ReactNode } from 'react'
import { useState } from 'react'
import { Badge, Button, Checkbox, FilterGroup, FilterItem, FilterPanel, FilterSearch, FilterSection, Icon, LinkButton, TextInput } from '@joseebasanta/agentic-design-system'

export const filters = [
  { value: 'date', title: 'Date', icon: 'calendar-line' },
  { value: 'customers', title: 'Customers', icon: 'user-6-line' },
  { value: 'amount', title: 'Amount', icon: 'money-dollar-circle-line' },
  { value: 'categories', title: 'Categories', icon: 'price-tag-3-line' },
  { value: 'accounts', title: 'Accounts', icon: 'bank-line' },
] as const

const people = ['James Brown', 'Sophia Williams', 'Arthur Taylor', 'Emma Wright', 'Matthew Johnson', 'Laura Perez', 'Wei Chen']

export const clearAndApply = <>
  <Button size="small" appearance="neutral" visualStyle="stroke" onClick={() => {}}>Clear</Button>
  <Button size="small" type="submit">Apply</Button>
</>

/** For themes where the filled button of the brand is below 4.5:1. */
export const quietFooter = <>
  <Button size="small" appearance="neutral" visualStyle="stroke" onClick={() => {}}>Clear</Button>
  <Button size="small" appearance="neutral" visualStyle="stroke" type="submit">Apply</Button>
</>

function People() {
  const [query, setQuery] = useState('')
  return (
    <FilterSection value="customers" title="Customers" leadingIcon={<Icon name="user-6-line" />}
      actions={<LinkButton appearance="neutral" onClick={() => {}}>Select All</LinkButton>}
      search={<FilterSearch label="Search customers" placeholder="Search..." shortcut="⌘K" value={query} onChange={(event) => setQuery(event.target.value)} />}>
      <FilterGroup aria-label="Customers">{people.map((name, index) => <Checkbox key={name} label={name} sublabel="(Recipient)" defaultChecked={index === 0} />)}</FilterGroup>
    </FilterSection>
  )
}

/** The panel of the Figma blocks, always visible in the page. */
export function FigmaPanel({ label, start, only, footer = clearAndApply, badges = false }: {
  label: string
  start: string
  /** Leaves the other sections empty, so the panel is as high as this one. */
  only?: string
  footer?: ReactNode
  badges?: boolean
}) {
  const [section, setSection] = useState(start)
  const shown = (value: string) => only === undefined || only === value
  return (
    <FilterPanel inline aria-label={label} section={section} onSectionChange={setSection} footer={footer}
      items={filters.map(({ value, title, icon }) => (
        <FilterItem key={value} value={value} leadingIcon={<Icon name={icon} />} badge={badges && value === 'customers' && <Badge size="small">2</Badge>}>{title}</FilterItem>
      ))}>
      <FilterSection value="date" title="Date" leadingIcon={<Icon name="calendar-line" />} />
      {shown('customers') ? <People /> : <FilterSection value="customers" title="Customers" />}
      <FilterSection value="amount" title="Amount" leadingIcon={<Icon name="money-dollar-circle-line" />}>
        {shown('amount') && <>
          <FilterGroup title="Direction">
            <Checkbox label="Any" sublabel="(Recipient)" defaultChecked />
            <Checkbox label="In (e.g. deposits, refunds)" sublabel="(Recipient)" />
            <Checkbox label="Out (e.g. purchases, charges)" sublabel="(Recipient)" />
          </FilterGroup>
          <FilterGroup aria-label="Limits">
            {['Specific Amount', 'At least...', 'No more than...'].map((name) => (
              <TextInput key={name} label={name} placeholder="0.00" leadingIcon={<Icon name="money-dollar-circle-line" size={20} />} />
            ))}
          </FilterGroup>
        </>}
      </FilterSection>
      <FilterSection value="categories" title="Categories" leadingIcon={<Icon name="price-tag-3-line" />} />
      <FilterSection value="accounts" title="Accounts" leadingIcon={<Icon name="bank-line" />} />
    </FilterPanel>
  )
}
