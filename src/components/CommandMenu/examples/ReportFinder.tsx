import { useState } from 'react'
import {
  Badge, CommandMenu, CommandMenuGroup, CommandMenuInput, CommandMenuItem, CommandMenuList, Icon,
} from '@joseebasanta/agentic-design-system'
import type { IconName } from '@joseebasanta/agentic-design-system'

export type Report = { name: string; about: string; href: string; icon: IconName; isNew?: boolean }

/**
 * A menu that is part of the page, for choices that need a line of explanation.
 * Searching looks at the description too, because people may not know the name.
 */
export function ReportFinder({ reports }: { reports: Report[] }) {
  const [query, setQuery] = useState('')
  const words = query.trim().toLowerCase()
  const found = reports.filter((report) => `${report.name} ${report.about}`.toLowerCase().includes(words))

  return (
    <CommandMenu inline aria-label="Find a report">
      <CommandMenuInput label="Search reports" value={query} onChange={(event) => setQuery(event.target.value)} />
      <CommandMenuList emptyMessage="No reports found. Try “sales” or “team”.">
        <CommandMenuGroup title={`Reports (${found.length})`}>
          {found.map((report) => (
            <CommandMenuItem key={report.href} href={report.href} description={report.about}
              leadingIcon={<Icon name={report.icon} />} badge={report.isNew && <Badge color="green">New</Badge>}>
              {report.name}
            </CommandMenuItem>
          ))}
        </CommandMenuGroup>
      </CommandMenuList>
    </CommandMenu>
  )
}
