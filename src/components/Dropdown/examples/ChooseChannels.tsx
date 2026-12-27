import { useRef, useState } from 'react'
import { Button, Dropdown, DropdownGroup, DropdownItem, Icon } from '@joseebasanta/agentic-design-system'

export type ChooseChannelsProps = {
  /** Options by group: `{ 'Social media': ['Google', 'YouTube'] }`. */
  groups: Record<string, string[]>
  value: string[]
  onValueChange: (value: string[]) => void
}

/**
 * Pick several things to filter a page.
 * - The menu stays open while people choose, and the page follows at once.
 * - The button says how many are on, so people see it when the menu is closed.
 */
export function ChooseChannels({ groups, value, onValueChange }: ChooseChannelsProps) {
  const button = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button ref={button} appearance="neutral" visualStyle="stroke" size="small" leadingIcon={<Icon name="filter-3-line" size={20} />}
        aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        {value.length > 0 ? `Channels (${value.length})` : 'Channels'}
      </Button>
      <Dropdown anchor={button} open={open} onOpenChange={setOpen}>
        {Object.entries(groups).map(([title, options]) => (
          <DropdownGroup key={title} title={title}>
            {options.map((option) => (
              <DropdownItem key={option} checked={value.includes(option)}
                onCheckedChange={(checked) => onValueChange(checked ? [...value, option] : value.filter((item) => item !== option))}>{option}</DropdownItem>
            ))}
          </DropdownGroup>
        ))}
      </Dropdown>
    </>
  )
}
