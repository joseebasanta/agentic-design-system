import type { FormEvent } from 'react'
import { Button, CompactSelect, SelectOption, TextInput } from '@joseebasanta/agentic-design-system'

const countries = [
  { code: '+43', name: 'Austria', stripes: ['#c8102e', '#ffffff', '#c8102e'] },
  { code: '+33', name: 'France', stripes: ['#002654', '#ffffff', '#ce1126'], upright: true },
  { code: '+49', name: 'Germany', stripes: ['#000000', '#dd0000', '#ffce00'] },
  { code: '+353', name: 'Ireland', stripes: ['#169b62', '#ffffff', '#ff883e'], upright: true },
  { code: '+39', name: 'Italy', stripes: ['#009246', '#ffffff', '#ce2b37'], upright: true },
]

/** Stands in for the flags of your product. */
function Flag({ stripes, upright = false }: { stripes: string[]; upright?: boolean }) {
  return (
    <svg viewBox="0 0 30 30" width="20" height="20" style={{ borderRadius: 'var(--ads-radius-full)' }}>
      {stripes.map((fill, index) => (upright
        ? <rect key={index} x={index * 10} width="10" height="30" fill={fill} />
        : <rect key={index} y={index * 10} width="30" height="10" fill={fill} />))}
    </svg>
  )
}

/**
 * Two fields that need a second, small answer: a country code and a currency.
 * - Both start with the most likely answer, so most people only type.
 * - The list has the whole name, and the closed field the short one: `shortLabel`.
 */
export function RequestPayment({ onRequest }: { onRequest: (request: Record<string, FormDataEntryValue>) => void }) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onRequest(Object.fromEntries(new FormData(event.currentTarget)))
  }

  return (
    <form onSubmit={submit} style={{ display: 'grid', gap: 'var(--ads-spacing-16)', inlineSize: 'min(100%, 300px)' }}>
      <TextInput label="Phone number" name="phone" type="tel" autoComplete="tel-national" required leadingSelect={
        <CompactSelect label="Country code" name="country" defaultValue="+33">
          {countries.map(({ code, name, ...flag }) => (
            <SelectOption key={code} value={code} shortLabel={code} sublabel={code} media={<Flag {...flag} />}>{name}</SelectOption>
          ))}
        </CompactSelect>
      } />
      <TextInput label="Amount" name="amount" inputMode="decimal" placeholder="0.00" required trailingSelect={
        <CompactSelect label="Currency" name="currency" defaultValue="EUR">
          <SelectOption value="EUR" shortLabel="EUR" sublabel="EUR">Euro</SelectOption>
          <SelectOption value="GBP" shortLabel="GBP" sublabel="GBP">British pound</SelectOption>
          <SelectOption value="USD" shortLabel="USD" sublabel="USD">US dollar</SelectOption>
        </CompactSelect>
      } />
      <Button type="submit" fullWidth>Request payment</Button>
    </form>
  )
}
