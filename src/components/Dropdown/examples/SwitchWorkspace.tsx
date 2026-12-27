import { useRef, useState } from 'react'
import { Avatar, Button, Dropdown, DropdownItem, DropdownSearch, Icon } from '@joseebasanta/agentic-design-system'

export type SwitchWorkspaceProps = {
  workspaces: { name: string; members: number }[]
  current: string
  onSwitch: (name: string) => void
  onAdd: () => void
}

/**
 * A long list with a search field. Under about 10 items, leave the field out.
 * - Your code filters the list. The search is empty again the next time it opens.
 * - The button in the footer belongs to the whole list, so it closes the menu itself.
 */
export function SwitchWorkspace({ workspaces, current, onSwitch, onAdd }: SwitchWorkspaceProps) {
  const button = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const found = workspaces.filter(({ name }) => name.toLowerCase().includes(query.trim().toLowerCase()))

  function change(next: boolean) {
    setOpen(next)
    if (!next) setQuery('')
  }

  return (
    <>
      <Button ref={button} appearance="neutral" visualStyle="stroke" size="small" trailingIcon={<Icon name="expand-up-down-line" size={20} />}
        aria-haspopup="menu" aria-expanded={open} onClick={() => change(!open)}>
        {current}
      </Button>
      <Dropdown anchor={button} open={open} onOpenChange={change} aria-label="Workspaces" emptyMessage={`No workspace matches "${query}".`}
        search={<DropdownSearch label="Search workspaces" value={query} onChange={(event) => setQuery(event.target.value)} />}
        footer={(
          <Button size="x-small" appearance="neutral" visualStyle="stroke" fullWidth leadingIcon={<Icon name="add-line" size={20} />}
            onClick={() => { change(false); onAdd() }}>Add workspace</Button>
        )}>
        {found.map(({ name, members }) => (
          <DropdownItem key={name} media={<Avatar size={20} name={name} />} sublabel={`${members} members`} onClick={() => onSwitch(name)}>{name}</DropdownItem>
        ))}
      </Dropdown>
    </>
  )
}
