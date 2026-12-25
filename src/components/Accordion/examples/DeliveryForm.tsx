import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { flushSync } from 'react-dom'
import { Accordion, AccordionItem, Button, TextInput } from '@joseebasanta/agentic-design-system'

export type DeliveryFormProps = {
  /** Called when every required field has a value. */
  onSubmit: (values: { name: string; address: string }) => void
}

type Field = 'name' | 'address'

/**
 * Open the section that has the error.
 * - Your state decides what is open: `open` with `onOpenChange`.
 * - flushSync opens the section first, because focus cannot move into a closed one.
 * - noValidate is needed: the browser cannot show its own message on a field in a closed section.
 */
export function DeliveryForm({ onSubmit }: DeliveryFormProps) {
  const [open, setOpen] = useState<Record<Field, boolean>>({ name: true, address: false })
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const form = useRef<HTMLFormElement>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const values = { name: String(data.get('name')).trim(), address: String(data.get('address')).trim() }
    const found: Partial<Record<Field, string>> = {
      ...(!values.name && { name: 'Enter your full name.' }),
      ...(!values.address && { address: 'Enter a street and number.' }),
    }
    const first = (['name', 'address'] as const).find((field) => found[field])
    flushSync(() => {
      setErrors(found)
      setOpen({ name: open.name || !!found.name, address: open.address || !!found.address })
    })
    if (first) form.current?.querySelector<HTMLInputElement>(`[name=${first}]`)?.focus()
    else onSubmit(values)
  }

  return (
    <form ref={form} noValidate onSubmit={handleSubmit} style={{ display: 'grid', gap: 'var(--ads-spacing-16)', inlineSize: 'min(100%, 27.5rem)' }}>
      <Accordion>
        <AccordionItem title="Contact" open={open.name} onOpenChange={(next) => setOpen({ ...open, name: next })}>
          <TextInput label="Full name" name="name" autoComplete="name" required error={errors.name} />
        </AccordionItem>
        <AccordionItem title="Delivery address" open={open.address} onOpenChange={(next) => setOpen({ ...open, address: next })}>
          <TextInput label="Street and number" name="address" autoComplete="street-address" required error={errors.address} />
        </AccordionItem>
      </Accordion>
      <Button type="submit">Continue</Button>
    </form>
  )
}
