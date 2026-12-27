import { useEffect, useState } from 'react'
import {
  Button, CommandMenu, CommandMenuFooter, CommandMenuGroup, CommandMenuInput, CommandMenuItem, CommandMenuList, Icon,
  LinkButton,
} from '@joseebasanta/agentic-design-system'
import type { IconName } from '@joseebasanta/agentic-design-system'

type Page = { name: string; href: string; icon: IconName }
type Action = { name: string; icon: IconName; onClick: () => void }

export type WorkspaceCommandMenuProps = {
  pages: Page[]
  actions: Action[]
}

const matches = (query: string) => ({ name }: { name: string }) => name.toLowerCase().includes(query.trim().toLowerCase())

/**
 * Go to a page or run an action from anywhere.
 * - ⌘K on a Mac and Ctrl K elsewhere open and close it. The button is there for everyone else.
 * - Render it once, near the root of the app.
 */
export function WorkspaceCommandMenu({ pages, actions }: WorkspaceCommandMenuProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.userAgent)

  function changeOpen(next: boolean) {
    setOpen(next)
    if (next) setQuery('')
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey) || event.defaultPrevented) return
      event.preventDefault()
      setQuery('')
      setOpen((current) => !current)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const foundPages = pages.filter(matches(query))
  const foundActions = actions.filter(matches(query))

  return (
    <>
      <Button appearance="neutral" visualStyle="stroke" leadingIcon={<Icon name="search-2-line" size={20} />} onClick={() => changeOpen(true)}>
        Search
      </Button>
      <CommandMenu open={open} onOpenChange={changeOpen}>
        <CommandMenuInput label="Search or jump to" shortcut={isMac ? '⌘K' : 'Ctrl K'}
          value={query} onChange={(event) => setQuery(event.target.value)} />
        <CommandMenuList emptyMessage={`Nothing matches “${query}”. Try a shorter word.`}>
          <CommandMenuGroup title="Actions">
            {foundActions.map((action) => (
              <CommandMenuItem key={action.name} leadingIcon={<Icon name={action.icon} />} onClick={action.onClick}>{action.name}</CommandMenuItem>
            ))}
          </CommandMenuGroup>
          <CommandMenuGroup title={`Pages (${foundPages.length})`}>
            {foundPages.map((page) => (
              <CommandMenuItem key={page.href} leadingIcon={<Icon name={page.icon} />} href={page.href}>{page.name}</CommandMenuItem>
            ))}
          </CommandMenuGroup>
        </CommandMenuList>
        <CommandMenuFooter>
          Not what you’re looking for? Try the <LinkButton size="small" href="#help">Help Center</LinkButton>
        </CommandMenuFooter>
      </CommandMenu>
    </>
  )
}
