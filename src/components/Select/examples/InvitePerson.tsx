import type { FormEvent } from 'react'
import { Button, Icon, InlineSelect, SelectOption, TextInput } from '@joseebasanta/agentic-design-system'

/**
 * Invite somebody and say what they can do.
 * - It starts with the safest role, so nobody gets too many rights by accident.
 */
export function InvitePerson({ onInvite }: { onInvite: (email: string, role: string) => void }) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const answers = new FormData(event.currentTarget)
    onInvite(String(answers.get('email')), String(answers.get('role')))
  }

  return (
    <form onSubmit={submit} style={{ display: 'grid', gap: 'var(--ads-spacing-16)', inlineSize: 'min(100%, 360px)' }}>
      <TextInput label="Invite a person" name="email" type="email" autoComplete="off" placeholder="name@company.com" required
        leadingIcon={<Icon name="user-6-line" size={20} />}
        trailingSelect={
          <InlineSelect label="Role" name="role" defaultValue="view">
            <SelectOption value="view">Can view</SelectOption>
            <SelectOption value="comment">Can comment</SelectOption>
            <SelectOption value="edit">Can edit</SelectOption>
          </InlineSelect>
        } />
      <Button type="submit" fullWidth>Send invite</Button>
    </form>
  )
}
