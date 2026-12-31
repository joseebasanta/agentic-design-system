import type { FormEvent } from 'react'
import { Button, Icon, Select, SelectGroup, SelectOption } from '@joseebasanta/agentic-design-system'

/**
 * Two selects in a plain form. The form reads the answers by their `name`.
 * - `required` is enough: without an answer the form is not sent, and a message shows under the field.
 * - The second one starts with the most common answer, so most people can leave it.
 */
export function SchedulePayment({ onSchedule }: { onSchedule: (payment: { type: string; repeat: string }) => void }) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const answers = new FormData(event.currentTarget)
    onSchedule({ type: String(answers.get('type')), repeat: String(answers.get('repeat')) })
  }

  return (
    <form onSubmit={submit} style={{ display: 'grid', gap: 'var(--ads-spacing-16)', inlineSize: 'min(100%, 300px)' }}>
      <Select label="Payment type" name="type" required placeholder="Select a type" hint="It helps you find the payment later.">
        <SelectGroup title="Home">
          <SelectOption value="rent" leadingIcon={<Icon name="home-4-line" />}>Rent</SelectOption>
          <SelectOption value="utilities" leadingIcon={<Icon name="flashlight-line" />}>Utilities</SelectOption>
          <SelectOption value="phone" leadingIcon={<Icon name="smartphone-line" />}>Phone bill</SelectOption>
        </SelectGroup>
        <SelectGroup title="Other">
          <SelectOption value="taxes" leadingIcon={<Icon name="file-list-2-line" />}>Taxes</SelectOption>
          <SelectOption value="tuition" leadingIcon={<Icon name="building-line" />}>Tuition fee</SelectOption>
          <SelectOption value="donation" leadingIcon={<Icon name="hand-coin-line" />}>Donation</SelectOption>
        </SelectGroup>
      </Select>
      <Select label="Repeat" name="repeat" defaultValue="monthly">
        <SelectOption value="never">Never</SelectOption>
        <SelectOption value="weekly">Every week</SelectOption>
        <SelectOption value="monthly">Every month</SelectOption>
        <SelectOption value="yearly">Every year</SelectOption>
      </Select>
      <Button type="submit" fullWidth>Schedule payment</Button>
    </form>
  )
}
