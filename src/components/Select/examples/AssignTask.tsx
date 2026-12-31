import { useState } from 'react'
import { Avatar, Icon, Select, SelectOption } from '@joseebasanta/agentic-design-system'

const people = [
  { id: 'sophia', name: 'Sophia Williams' },
  { id: 'arthur', name: 'Arthur Taylor' },
  { id: 'james', name: 'James Brown' },
  { id: 'emma', name: 'Emma Wright' },
  { id: 'matthew', name: 'Matthew Johnson' },
  { id: 'laura', name: 'Laura Perez' },
]

/**
 * A choice that is saved at once, so there is no form and no button.
 * - "Nobody" is an option, because people must be able to take an answer back.
 */
export function AssignTask({ onAssign }: { onAssign: (person: string) => void }) {
  const [person, setPerson] = useState('')

  function assign(next: string) {
    setPerson(next)
    onAssign(next)
  }

  return (
    <Select label="Assignee" value={person} onValueChange={assign} leadingIcon={<Icon name="user-6-line" />}
      hint="They get an email about this task." style={{ inlineSize: 'min(100%, 300px)' }}>
      <SelectOption value="" leadingIcon={<Icon name="user-6-line" />}>Nobody</SelectOption>
      {people.map(({ id, name }) => (
        <SelectOption key={id} value={id} sublabel={`@${id}`} media={<Avatar size={20} name={name} />}>{name}</SelectOption>
      ))}
    </Select>
  )
}
