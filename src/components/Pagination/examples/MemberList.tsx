import { useRef, useState } from 'react'
import { Avatar, Button, Dropdown, DropdownItem, Icon, Pagination } from '@joseebasanta/agentic-design-system'
import type { AvatarColor } from '@joseebasanta/agentic-design-system'

export type Member = { id: string; name: string; email: string; role: string; photo?: string; color?: AvatarColor }

/**
 * A list of members, some at a time.
 * - All members are already here, so the pages are buttons. With pages from a server, use `getHref`.
 * - With another number of rows, the first member people see stays in view.
 */
export function MemberList({ members }: { members: Member[] }) {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(5)
  const pageCount = Math.max(1, Math.ceil(members.length / pageSize))
  const start = (page - 1) * pageSize

  return (
    <div>
      <ul aria-label="Members" style={{ margin: 0, padding: 0, listStyle: 'none' }}>
        {members.slice(start, start + pageSize).map((member) => (
          <li key={member.id} style={{
            display: 'flex', alignItems: 'center', gap: 'var(--ads-spacing-12)', paddingBlock: 'var(--ads-spacing-12)',
            borderBlockEnd: '1px solid var(--ads-color-stroke-soft-200)',
          }}>
            <Avatar size={40} name={member.name} src={member.photo} color={member.color} aria-hidden />
            <span style={{ flex: '1 1 0', minInlineSize: 0, overflowWrap: 'anywhere' }}>
              <span className="ads-type-label-sm" style={{ display: 'block', color: 'var(--ads-color-text-strong-950)' }}>{member.name}</span>
              <span className="ads-type-paragraph-xs" style={{ display: 'block', color: 'var(--ads-color-text-sub-600)' }}>{member.email}</span>
            </span>
            <span className="ads-type-paragraph-sm" style={{ color: 'var(--ads-color-text-sub-600)' }}>{member.role}</span>
          </li>
        ))}
      </ul>
      <Pagination aria-label="Pages of members" page={page} pageCount={pageCount} onPageChange={setPage} style={{ marginBlockStart: 'var(--ads-spacing-24)' }}
        trailingContent={<PageSize value={pageSize} onChange={(next) => {
          setPage(Math.floor(start / next) + 1)
          setPageSize(next)
        }} />} />
    </div>
  )
}

function PageSize({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  const button = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button ref={button} size="x-small" appearance="neutral" visualStyle="stroke" trailingIcon={<Icon name="arrow-down-s-line" size={20} />}
        aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        {`${value} / page`}
      </Button>
      <Dropdown anchor={button} open={open} onOpenChange={setOpen} align="end" aria-label="Members on a page">
        {[5, 10, 20].map((size) => (
          <DropdownItem key={size} checked={size === value} onCheckedChange={() => { onChange(size); setOpen(false) }}>{`${size} / page`}</DropdownItem>
        ))}
      </Dropdown>
    </>
  )
}
