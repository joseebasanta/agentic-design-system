import { useEffect, useState } from 'react'
import {
  Avatar, CommandMenu, CommandMenuGroup, CommandMenuInput, CommandMenuItem, CommandMenuList, LinkButton,
} from '@joseebasanta/agentic-design-system'

export type Person = { name: string; username: string; photo?: string }

export type PeopleSearchProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  recent: Person[]
  /** Asks your server. Stop the request when `signal` aborts. */
  search: (query: string, signal: AbortSignal) => Promise<Person[]>
}

/**
 * Find a person when the results come from a server.
 * - `loading` keeps "No people found" away until the answer is here.
 * - Each new letter cancels the request before it, so an old answer never replaces a new one.
 */
export function PeopleSearch({ open, onOpenChange, recent, search }: PeopleSearchProps) {
  const [query, setQuery] = useState('')
  const [answer, setAnswer] = useState<{ query: string; people: Person[]; failed?: boolean }>({ query: '', people: [] })
  const text = query.trim()

  useEffect(() => {
    if (!text) return
    const request = new AbortController()
    const wait = setTimeout(() => {
      search(text, request.signal).then(
        (people) => { if (!request.signal.aborted) setAnswer({ query: text, people }) },
        () => { if (!request.signal.aborted) setAnswer({ query: text, people: [], failed: true }) },
      )
    }, 200)
    return () => { clearTimeout(wait); request.abort() }
  }, [text, search])

  const waiting = text !== '' && answer.query !== text
  const people = text === '' ? recent : waiting ? [] : answer.people

  return (
    <CommandMenu aria-label="Find a person" open={open} onOpenChange={(next) => { setQuery(''); onOpenChange(next) }}>
      <CommandMenuInput label="Search people" placeholder="Name or username" value={query} onChange={(event) => setQuery(event.target.value)} />
      <CommandMenuList loading={waiting}
        emptyMessage={answer.failed ? 'Search is not working right now. Try again in a minute.' : 'No people found. Try their username.'}>
        <CommandMenuGroup title={text ? `Results (${people.length})` : 'Recent'}
          actions={<LinkButton size="small" appearance="neutral" underline="interaction" href="#people">See all</LinkButton>}>
          {people.map((person) => (
            <CommandMenuItem key={person.username} href={`#people/${person.username}`} sublabel={`@${person.username}`}
              media={<Avatar size={20} name={person.name} src={person.photo} />}>
              {person.name}
            </CommandMenuItem>
          ))}
        </CommandMenuGroup>
      </CommandMenuList>
    </CommandMenu>
  )
}
