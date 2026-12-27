import { useRef, useState } from 'react'
import { Avatar, Badge, Button, Dropdown, DropdownGroup, DropdownItem, Icon } from '@joseebasanta/agentic-design-system'

export type AccountMenuProps = {
  person: { name: string; email: string; src?: string }
  darkMode: boolean
  onDarkModeChange: (on: boolean) => void
  onLogOut: () => void
}

/**
 * Everything about the account, behind one button in the top bar.
 * - The first row goes to the profile. The plan is one row too: "Upgrade" only looks like a button.
 * - Dark mode works at once, so it is a switch and the menu stays open.
 * - "Log out" is last and alone, so nobody presses it by accident.
 */
export function AccountMenu({ person, darkMode, onDarkModeChange, onLogOut }: AccountMenuProps) {
  const button = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button ref={button} appearance="neutral" visualStyle="stroke" size="small" trailingIcon={<Icon name="arrow-down-s-line" size={20} />}
        aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        Account
      </Button>
      <Dropdown anchor={button} open={open} onOpenChange={setOpen} footer="Version 1.5.69">
        <DropdownGroup>
          <DropdownItem href="#profile" description={person.email} media={<Avatar size={40} name={person.name} src={person.src} />}
            badge={<Badge color="green" visualStyle="light">Pro</Badge>}>{person.name}</DropdownItem>
          <DropdownItem leadingIcon={<Icon name="moon-line" />} control="switch" checked={darkMode} onCheckedChange={onDarkModeChange}>Dark mode</DropdownItem>
        </DropdownGroup>
        <DropdownGroup>
          <DropdownItem href="#account" leadingIcon={<Icon name="user-settings-line" />}>Account settings</DropdownItem>
          <DropdownItem href="#integrations" leadingIcon={<Icon name="layout-grid-line" />}>Integrations</DropdownItem>
        </DropdownGroup>
        <DropdownGroup title="Support">
          <DropdownItem href="#guide" leadingIcon={<Icon name="book-2-line" />}>Guide</DropdownItem>
          <DropdownItem href="#help" leadingIcon={<Icon name="question-answer-line" />}>Help center</DropdownItem>
        </DropdownGroup>
        <DropdownGroup>
          <DropdownItem href="#plans" description="12,000 views" actionLabel="Upgrade">Free plan</DropdownItem>
        </DropdownGroup>
        <DropdownGroup>
          <DropdownItem onClick={onLogOut} leadingIcon={<Icon name="logout-box-r-line" />}>Log out</DropdownItem>
        </DropdownGroup>
      </Dropdown>
    </>
  )
}
