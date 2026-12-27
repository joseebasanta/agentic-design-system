import { useState } from 'react'
import {
  Badge, Button, Checkbox, Drawer, DrawerBody, DrawerFooter, DrawerHeader, DrawerSection, Icon, LinkButton,
} from '@joseebasanta/agentic-design-system'

export type FilterResultsProps = {
  /** Options by group: `{ Status: ['Open', 'Archived'] }`. */
  groups: Record<string, string[]>
  value: string[]
  onValueChange: (value: string[]) => void
  /** How many results the current filters leave. */
  results: number
}

/**
 * Filters for a list. Each choice counts at once, so the footer only says what people will see.
 * - The badge counts the filters that are on, and says it in words to screen readers.
 * - "Clear all" is about the whole drawer, so it goes in the header.
 */
export function FilterResults({ groups, value, onValueChange, results }: FilterResultsProps) {
  const [open, setOpen] = useState(false)
  const count = value.length

  return (
    <>
      <Button appearance="neutral" visualStyle="stroke" size="small" leadingIcon={<Icon name="filter-3-line" size={20} />} aria-haspopup="dialog" onClick={() => setOpen(true)}>Filter</Button>
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerHeader title="Filters"
          badge={count > 0 && <Badge aria-label={`${count} on`}>{count}</Badge>}
          actions={count > 0 && <LinkButton size="medium" appearance="neutral" underline="interaction" onClick={() => onValueChange([])}>Clear all</LinkButton>} />
        <DrawerBody>
          {Object.entries(groups).map(([group, options]) => (
            <DrawerSection key={group} title={group}>
              <div style={{ display: 'grid', gap: 'var(--ads-spacing-16)' }}>
                {options.map((option) => (
                  <Checkbox key={option} label={option} checked={value.includes(option)}
                    onChange={(event) => onValueChange(event.target.checked ? [...value, option] : value.filter((item) => item !== option))} />
                ))}
              </div>
            </DrawerSection>
          ))}
        </DrawerBody>
        <DrawerFooter>
          <Button onClick={() => setOpen(false)}>{results === 1 ? 'Show 1 result' : `Show ${results} results`}</Button>
        </DrawerFooter>
      </Drawer>
    </>
  )
}
