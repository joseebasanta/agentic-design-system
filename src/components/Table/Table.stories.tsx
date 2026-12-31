import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import {
  Avatar, AvatarGroup, Badge, Icon, IconButton, KeyIcon, LinkButton, ProgressBar, Rating, StatusBadge, Table, TableBody, TableCell, TableHeader,
  TableHeaderCell, TableRow,
} from '@joseebasanta/agentic-design-system'
import type { TableCellProps, TableHeaderCellProps, TableProps, TableSort } from '@joseebasanta/agentic-design-system'
import {
  getTableCellIssues, getTableHeaderCellIssues, getTableIssues, getTableRowIssues, getTableValueIssues, tableCellPriorities, tableSelectionModes, tableSizes,
} from './Table.contract'
import { tableDefaults } from './Table.defaults'
import { people } from '../Avatar/Avatar.fixtures'
import { argTableFromDefaults } from '../../storybook/argTable'
import { FileTable, PaymentTable, ProjectTable } from './examples'
import './Table.stories.css'

const defaultTables = argTableFromDefaults(tableDefaults)
type Person = (typeof people)[number]
const [james, sophia, arthur, emma, matthew, laura] = people as [Person, Person, Person, Person, Person, Person]

const meta = {
  title: 'Components/Table/Table',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-table',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'layout'],
  component: Table,
  parameters: { layout: 'padded' },
  args: { 'aria-label': 'Team members', size: tableDefaults.size, minWidth: 560 },
  argTypes: {
    size: { control: 'inline-radio', options: tableSizes, table: defaultTables.size },
    selectionMode: { control: false, table: defaultTables.selectionMode },
    selectAllLabel: { control: false, table: defaultTables.selectAllLabel },
    selectedRows: { control: false }, onSelectedRowsChange: { control: false }, children: { control: false }, ref: { control: false },
  },
} satisfies Meta<typeof Table>
export default meta
type Story = StoryObj<typeof meta>

const gallery = { layout: 'padded', controls: { disable: true } }
const box = (element: Element) => element.getBoundingClientRect()

const team = [
  { ...james, title: 'Marketing manager', active: true }, { ...sophia, title: 'HR assistant', active: true }, { ...arthur, title: 'Data engineer', active: false },
]
const email = (name: string) => `${name.split(' ')[0]!.toLowerCase()}@example.com`

/** Three people. Change the size to see low rows: then leave out the second line and use smaller pictures. */
export const Playground: Story = {
  tags: ['!manifest'],
  render: (args) => (
    <Table {...args}>
      <TableHeader>
        <TableHeaderCell width="45%">Name</TableHeaderCell>
        <TableHeaderCell>Title</TableHeaderCell>
        <TableHeaderCell>Status</TableHeaderCell>
      </TableHeader>
      <TableBody>
        {team.map(({ name, photo, color, title, active }) => (
          <TableRow key={name}>
            <TableCell rowHeader media={<Avatar name={name} src={photo} color={color} size={args.size === 'small' ? 24 : 40} />}
              description={args.size === 'small' ? undefined : email(name)}>{name}</TableCell>
            <TableCell>{title}</TableCell>
            <TableCell><StatusBadge status={active ? 'success' : 'disabled'}>{active ? 'Active' : 'Absent'}</StatusBadge></TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
}

const deleted = fn()
const renamed = fn()
const sharedFiles = [
  { id: 'contract', name: 'employee-contract.pdf', format: 'pdf', size: '1.2 MB', owner: james, updated: 'July 17, 2026' },
  { id: 'proposal', name: 'project-proposal.docx', format: 'docx', size: '840 KB', owner: sophia, updated: 'July 20, 2026' },
  { id: 'budget', name: 'budget-spreadsheet.xlsx', format: 'xlsx', size: '2.1 MB', owner: arthur, updated: 'July 29, 2026' },
].map((file) => ({ ...file, owner: { ...file.owner, email: email(file.owner.name) } }))

function Files() {
  const [files, setFiles] = useState(sharedFiles)
  return <FileTable files={files} onRename={renamed} onDelete={(ids) => { deleted(ids); setFiles((current) => current.filter(({ id }) => !ids.includes(id))) }} />
}

/**
 * Give each row a `value`, and the table `selectedRows`, to do one thing with several rows. Every row gets a checkbox.
 * Copy `examples/FileTable.tsx`: it is an example, not a package export.
 */
export const SelectRows: Story = {
  name: 'Select files to delete',
  parameters: gallery,
  render: () => <Files />,
  play: async ({ canvas, userEvent }) => {
    deleted.mockClear()
    const table = canvas.getByRole('table', { name: 'Shared files' })
    await expect(table).toBeVisible()
    await expect(canvas.getAllByRole('columnheader')).toHaveLength(5)
    await expect(canvas.getByRole('columnheader', { name: 'Actions' })).toBeInTheDocument()
    await expect(canvas.getAllByRole('rowheader')[0]!.querySelector('.ads-table-cell__title')).toHaveTextContent('employee-contract.pdf')
    const all = canvas.getByRole('checkbox', { name: 'Select all files' })
    // The file names its checkbox. One of three gives the mixed state.
    await userEvent.click(canvas.getByRole('checkbox', { name: 'project-proposal.docx' }))
    await expect(all).toBePartiallyChecked()
    const status = canvas.getByText('1 of 3 files selected')
    await expect(status).toHaveRole('status')
    await userEvent.click(all)
    await expect(all).toBeChecked()
    await expect(canvas.getByRole('checkbox', { name: 'employee-contract.pdf' })).toBeChecked()
    await userEvent.click(all)
    await expect(canvas.queryByRole('button', { name: /^Delete \d/ })).toBeNull()
    // The keyboard works as on any checkbox.
    canvas.getByRole('checkbox', { name: 'budget-spreadsheet.xlsx' }).focus()
    await userEvent.keyboard(' ')
    await userEvent.click(canvas.getByRole('button', { name: 'Delete 1 file' }))
    await expect(deleted).toHaveBeenCalledWith(['budget'])
    await expect(status).toHaveFocus()
    await expect(canvas.getAllByRole('rowheader')).toHaveLength(2)
    // Every button says which file it is for.
    await userEvent.click(canvas.getByRole('button', { name: 'Rename project-proposal.docx' }))
    await expect(renamed).toHaveBeenCalledWith('proposal')
  },
}

/**
 * Give a column `onSortChange` to sort by it, and `sort` on the one that is in use. Amounts line up at the end.
 * Copy `examples/PaymentTable.tsx`: it is an example, not a package export.
 */
export const SortColumns: Story = {
  name: 'Sort payments',
  parameters: gallery,
  render: () => (
    <PaymentTable payments={[
      { id: '1', name: 'Investment return', icon: 'line-chart-line', method: 'Wire', date: '2026-09-12', amount: 560, status: 'Paid' },
      { id: '2', name: 'Office rent', icon: 'building-line', method: 'Bank transfer', date: '2026-09-01', amount: -1599, status: 'Paid' },
      { id: '3', name: 'Freelance income', icon: 'computer-line', method: 'Bank transfer', date: '2026-09-18', amount: 1250.5, status: 'Pending' },
      { id: '4', name: 'Utilities', icon: 'flashlight-line', method: 'Card', date: '2026-09-09', amount: -63.75, status: 'Failed' },
    ]} />
  ),
  play: async ({ canvas, userEvent }) => {
    const names = () => canvas.getAllByRole('rowheader').map((cell) => cell.textContent)
    const column = (name: string) => canvas.getByRole('columnheader', { name })
    await expect(names()).toEqual(['Freelance income', 'Investment return', 'Utilities', 'Office rent'])
    await expect(column('Date')).toHaveAttribute('aria-sort', 'descending')
    await expect(column('Amount')).not.toHaveAttribute('aria-sort')
    await userEvent.click(canvas.getByRole('button', { name: 'Amount' }))
    await expect(column('Amount')).toHaveAttribute('aria-sort', 'ascending')
    await expect(column('Date')).not.toHaveAttribute('aria-sort')
    await expect(names()).toEqual(['Office rent', 'Utilities', 'Investment return', 'Freelance income'])
    // The focus stays, so people can press again for the other direction.
    await userEvent.keyboard('{Enter}')
    await expect(column('Amount')).toHaveAttribute('aria-sort', 'descending')
    await expect(names()[0]).toBe('Freelance income')
    await expect(canvas.queryByRole('button', { name: 'Status' })).toBeNull()
  },
}

const archived = fn()

/**
 * A cell can hold components: badges, people, a progress bar, or buttons in `actions`.
 * Copy `examples/ProjectTable.tsx`: it is an example, not a package export.
 */
export const CellContents: Story = {
  name: 'Show more than text',
  parameters: gallery,
  render: () => (
    <ProjectTable onArchive={archived} projects={[
      { id: 'app', name: 'Mobile app', client: 'Apex Financial', icon: 'smartphone-line', topics: ['Design', 'Research', 'iOS', 'Android'], members: [james, sophia, arthur, emma, matthew], progress: 80 },
      { id: 'site', name: 'New website', client: 'Orandis', icon: 'global-line', topics: ['Marketing', 'Design'], members: [emma, laura], progress: 40 },
      { id: 'audit', name: 'Security audit', client: 'Pulse Healthcare', icon: 'shield-check-line', topics: ['Security'], members: [matthew, james, sophia], progress: 20 },
    ]} />
  ),
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole('progressbar', { name: 'Progress of Mobile app' })).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Actions for New website' }))
    await userEvent.click(canvas.getByRole('menuitem', { name: 'Archive' }))
    await expect(archived).toHaveBeenCalledWith('site')
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

const user = (size: 40 | 32) => <KeyIcon icon={<Icon name="user-6-line" />} size={size} />
const more = <IconButton size="x-small" appearance="neutral" visualStyle="ghost" icon={<Icon name="more-2-line" size={20} />} aria-label="Actions" onClick={() => {}} />

export const Matrix: Story = {
  name: 'Figma Matrix',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => (
    <div className="table-story-stack">
      {tableSizes.map((size) => (
        <Table key={size} aria-label={size} size={size} selectedRows={['passive']} onSelectedRowsChange={() => {}}>
          <TableHeader>
            <TableHeaderCell width={256} onSortChange={() => {}}>Members</TableHeaderCell>
            <TableHeaderCell sort="ascending" onSortChange={() => {}}>Rating</TableHeaderCell>
            <TableHeaderCell width={196} sort="descending" onSortChange={() => {}}>Progress</TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell>
            <TableHeaderCell>Badges</TableHeaderCell>
            <TableHeaderCell>People</TableHeaderCell>
            <TableHeaderCell labelHidden>Actions</TableHeaderCell>
          </TableHeader>
          <TableBody>
            {tableCellPriorities.map((priority) => (
              <TableRow key={priority} value={priority}>
                <TableCell rowHeader priority={priority} media={user(size === 'medium' ? 40 : 32)} description={size === 'medium' ? 'Insert description' : undefined}>{`Title ${priority}`}</TableCell>
                <TableCell><Rating value={4.5} /></TableCell>
                <TableCell><ProgressBar aria-label="Progress" value={80} /></TableCell>
                <TableCell><StatusBadge status="success">Completed</StatusBadge></TableCell>
                <TableCell><Badge color="blue">Badge</Badge><Badge color="purple">Badge</Badge><Badge>+4</Badge></TableCell>
                <TableCell><AvatarGroup aria-label="People" size={24} total={13}>{people.slice(0, 4).map(({ name, photo, color }) => <Avatar key={name} name={name} src={photo} color={color} />)}</AvatarGroup></TableCell>
                <TableCell actions={more} />
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ))}
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    for (const [size, height] of [['medium', 64], ['small', 48]] as const) {
      const table = canvas.getByRole('table', { name: size })
      const [head, ...rows] = [...table.querySelectorAll('tr')]
      // Figma: a header of 36 px, 8 px below it, and 12 px between rows.
      await expect(box(head!).height).toBe(36)
      const [first, second, third] = rows
      await expect(box(table).height).toBe(36 + 8 + 3 * height + 2 * 12)
      const area = (row: Element) => {
        const cell = row.querySelector('th')!
        const style = getComputedStyle(cell, '::before')
        return [box(cell).top + parseFloat(getComputedStyle(cell).borderTopWidth) + parseFloat(style.top), parseFloat(style.height)].map(Math.round)
      }
      await expect(area(first!)).toEqual([Math.round(box(head!).bottom) + 8, height])
      await expect(area(second!)).toEqual([area(first!)[0]! + height + 12, height])
      await expect(area(third!)[1]).toBe(height)
      // 12 px to the checkbox, 12 to the picture, 12 to the text. The name of the column starts above the picture.
      const row = first!
      const parts = ['.ads-checkbox__control', '.ads-table-cell__media', '.ads-table-cell__text'].map((part) => box(row.querySelector(part)!))
      await expect(parts[0]!.left - box(row).left).toBe(12)
      await expect(parts[1]!.left - parts[0]!.right).toBe(12)
      await expect(parts[2]!.left - parts[1]!.right).toBe(12)
      // Everything is in the middle of the row.
      const middle = area(row)[0]! + height / 2
      for (const part of ['.ads-checkbox__control', '.ads-key-icon', '.ads-status-badge', 'button']) {
        const place = box(row.querySelector(part)!)
        await expect(Math.abs(place.top + place.height / 2 - middle)).toBeLessThanOrEqual(1)
      }
    }
    await expect(canvasElement.querySelectorAll('[aria-sort]')).toHaveLength(4)
  },
}

const picked = fn()
function Pages() {
  const [selected, setSelected] = useState(['other-page', 'two'])
  const [plan, setPlan] = useState(['free'])
  const change = (rows: string[]) => { picked(rows); setSelected(rows) }
  return (
    <div className="table-story-stack">
      <Table aria-label="Several" size="small" selectedRows={selected} onSelectedRowsChange={change}>
        <TableHeader><TableHeaderCell>Name</TableHeaderCell></TableHeader>
        <TableBody>
          <TableRow value="one"><TableCell rowHeader>One</TableCell></TableRow>
          <TableRow value="two"><TableCell rowHeader>Two</TableCell></TableRow>
          <TableRow><TableCell rowHeader>You (owner)</TableCell></TableRow>
        </TableBody>
      </Table>
      <Table aria-label="One" size="small" selectionMode="single" selectedRows={plan} onSelectedRowsChange={(rows) => { picked(rows); setPlan(rows) }}>
        <TableHeader><TableHeaderCell>Plan</TableHeaderCell><TableHeaderCell align="end">Price</TableHeaderCell></TableHeader>
        <TableBody>
          <TableRow value="free"><TableCell rowHeader>Free</TableCell><TableCell align="end">$0</TableCell></TableRow>
          <TableRow value="pro"><TableCell rowHeader>Pro</TableCell><TableCell align="end">$25</TableCell></TableRow>
        </TableBody>
      </Table>
    </div>
  )
}

export const Selection: Story = {
  name: 'Keep other pages, and choose only one',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <Pages />,
  play: async ({ canvas, userEvent }) => {
    picked.mockClear()
    // A row without a value has no checkbox, and "select all" does not count it.
    await expect(canvas.getAllByRole('checkbox')).toHaveLength(3)
    const all = canvas.getByRole('checkbox', { name: 'Select all rows' })
    await expect(all).toBePartiallyChecked()
    await userEvent.click(all)
    await expect(picked).toHaveBeenLastCalledWith(['other-page', 'two', 'one'])
    await expect(all).toBeChecked()
    await userEvent.click(all)
    await expect(picked).toHaveBeenLastCalledWith(['other-page'])
    // The whole cell is the target, not only the box.
    const cell = canvas.getByRole('checkbox', { name: 'One' }).closest('td')!
    await expect(document.elementFromPoint(box(cell).left + 3, box(cell).top + 6)!.closest('label')).not.toBeNull()
    await userEvent.click(canvas.getByRole('radio', { name: 'Pro' }))
    await expect(picked).toHaveBeenLastCalledWith(['pro'])
    await expect(canvas.getByRole('radio', { name: 'Free' })).not.toBeChecked()
    await userEvent.keyboard('{ArrowUp}')
    await expect(canvas.getByRole('radio', { name: 'Free' })).toBeChecked()
  },
}

const sorted = fn<(sort: TableSort) => void>()

export const Disabled: Story = {
  name: 'Turn the header off',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => (
    <Table aria-label="Loading" selectedRows={[]} onSelectedRowsChange={() => {}}>
      <TableHeader disabled><TableHeaderCell sort="ascending" onSortChange={sorted}>Members</TableHeaderCell><TableHeaderCell onSortChange={sorted}>Date</TableHeaderCell></TableHeader>
      <TableBody />
    </Table>
  ),
  play: async ({ canvas, userEvent }) => {
    sorted.mockClear()
    await expect(canvas.getByRole('checkbox')).toBeDisabled()
    const button = canvas.getByRole('button', { name: 'Date' })
    await expect(button).toHaveAttribute('aria-disabled', 'true')
    // It can keep the focus while the rows load, but does nothing.
    await userEvent.tab()
    await userEvent.tab()
    await expect(button).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    await expect(sorted).not.toHaveBeenCalled()
    await expect(box(canvas.getByRole('table')).height).toBe(36)
  },
}

function Members({ dir }: { dir: 'ltr' | 'rtl' }) {
  return (
    <div dir={dir}>
      <Table aria-label={`${dir} members`} minWidth={560} selectedRows={['a']} onSelectedRowsChange={() => {}}>
        <TableHeader>
          <TableHeaderCell onSortChange={() => {}}>Name</TableHeaderCell>
          <TableHeaderCell>Notes</TableHeaderCell>
          <TableHeaderCell align="end" sort="ascending" onSortChange={() => {}}>Amount</TableHeaderCell>
          <TableHeaderCell labelHidden>Actions</TableHeaderCell>
        </TableHeader>
        <TableBody>
          <TableRow value="a">
            <TableCell rowHeader media={user(40)} description="A second line that is longer than the first one">Matthew Johnson-Montgomery of the north region</TableCell>
            <TableCell>Text with a <strong>bold word</strong> and a <LinkButton size="small" href="#more">link</LinkButton></TableCell>
            <TableCell align="end">$1,599.00</TableCell>
            <TableCell actions={more} />
          </TableRow>
          <TableRow value="b">
            <TableCell rowHeader media={user(40)}>Wei Chen</TableCell>
            <TableCell priority="passive">None</TableCell>
            <TableCell align="end">$20.50</TableCell>
            <TableCell actions={more} />
          </TableRow>
        </TableBody>
      </Table>
    </div>
  )
}

export const Narrow: Story = {
  name: 'Scroll on a small screen, in both directions',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="table-story-stack table-story-narrow"><Members dir="ltr" /><Members dir="rtl" /></div>,
  play: async ({ canvas, canvasElement }) => {
    for (const dir of ['ltr', 'rtl']) {
      // Now the keyboard can reach the part that scrolls.
      const area = canvas.getByRole('region', { name: `${dir} members` })
      await expect(box(area).width).toBe(340)
      await expect(area).toHaveAttribute('tabindex', '0')
      const table = canvas.getByRole('table', { name: `${dir} members` })
      await expect(box(table).width).toBe(560)
      // Digits and the name of the column end at the same place.
      const [name, value] = ['.ads-table-header-cell--end .ads-table-header-cell__label', '.ads-table-cell--end .ads-table-cell__title'].map((part) => box(table.querySelector(part)!))
      await expect(dir === 'ltr' ? name!.right - value!.right : value!.left - name!.left).toBeCloseTo(12, 0)
    }
    await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(canvasElement.clientWidth)
  },
}

export const Themes: Story = {
  name: 'Use readable colors in every theme',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="table-story-themes">{([['light', 'blue', 'gray'], ['dark', 'blue', 'gray'], ['light', 'orange', 'slate'], ['dark', 'sky', 'slate']] as const).map(([mode, brand, neutral]) =>
    <div key={mode + brand} className="table-story-theme" data-color-scope="" data-color-mode={mode} data-color-brand={brand} data-color-neutral={neutral}>
      <Table aria-label={`${mode} ${brand}`} selectedRows={['James Brown']} onSelectedRowsChange={() => {}}>
        <TableHeader>
          <TableHeaderCell sort="ascending" onSortChange={() => {}}>Name</TableHeaderCell>
          <TableHeaderCell onSortChange={() => {}}>Status</TableHeaderCell>
          <TableHeaderCell labelHidden>Actions</TableHeaderCell>
        </TableHeader>
        <TableBody>
          {team.map(({ name, photo, color, active }) => (
            <TableRow key={name} value={name}>
              <TableCell rowHeader media={<Avatar name={name} src={photo} color={color} size={40} />} description={email(name)}>{name}</TableCell>
              <TableCell><StatusBadge status={active ? 'success' : 'disabled'}>{active ? 'Active' : 'Absent'}</StatusBadge></TableCell>
              <TableCell actions={more} />
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>)}</div>,
}

export const UsageProblems: Story = {
  name: 'Warn about usage problems',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  // Untyped code can pass anything. It must still render.
  render: () => (
    <Table {...{ 'aria-label': 'Fallback', size: 'huge', selectionMode: 'many', selectedRows: [], onSelectedRowsChange: () => {} } as unknown as TableProps}>
      <TableHeader><TableHeaderCell {...{ children: 'Name', sort: 'up', align: 'left' } as unknown as TableHeaderCellProps} /></TableHeader>
      <TableBody><TableRow value="No name"><TableCell {...{ children: 'Text', priority: 'bold', align: 'left' } as unknown as TableCellProps} /></TableRow></TableBody>
    </Table>
  ),
  play: async ({ canvas }) => {
    await expect(box(canvas.getByRole('table', { name: 'Fallback' })).height).toBe(108)
    await expect(canvas.getByRole('columnheader', { name: 'Name' })).not.toHaveAttribute('aria-sort')
    // Without a rowHeader the checkbox still has a name.
    await expect(canvas.getByRole('checkbox', { name: 'No name' })).toBeInTheDocument()
    await expect(getTableIssues({ 'aria-label': 'Files' })).toEqual([])
    await expect(getTableIssues({ 'aria-labelledby': 'files', selectedRows: [], onSelectedRowsChange: () => {}, selectionMode: tableSelectionModes[1] })).toEqual([])
    await expect(getTableIssues({ size: 'huge', selectionMode: 'many', selectedRows: [] })).toHaveLength(4)
    await expect(getTableValueIssues(['a', 'b'])).toEqual([])
    await expect(getTableValueIssues(['a', 'b', 'a'])[0]).toContain('"a"')
    await expect(getTableHeaderCellIssues({ children: 'Name', sort: 'ascending' })).toEqual([])
    await expect(getTableHeaderCellIssues({ children: '', align: 'left', sort: 'up' })).toHaveLength(3)
    await expect(getTableHeaderCellIssues({ children: 'Actions', labelHidden: true, onSortChange: () => {} })[0]).toContain('labelHidden')
    await expect(getTableRowIssues({})).toEqual([])
    await expect(getTableRowIssues({ onClick: () => {} })[0]).toContain('keyboard')
    await expect(getTableCellIssues({ children: 'Text', media: 'x' })).toEqual([])
    await expect(getTableCellIssues({ media: 'x', align: 'left', priority: 'bold' })).toHaveLength(3)
  },
}
