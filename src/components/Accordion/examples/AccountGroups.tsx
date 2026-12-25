import { Accordion, AccordionItem } from '@joseebasanta/agentic-design-system'

export type AccountGroup = {
  name: string
  count: number
  details: { label: string; value: string }[]
}

export type AccountGroupsProps = {
  groups: AccountGroup[]
}

/**
 * Groups with details inside.
 * - togglePosition="start" keeps the plus next to the name when the row is wide.
 * - The count is part of the title, so people can decide without opening it.
 */
export function AccountGroups({ groups }: AccountGroupsProps) {
  return (
    <Accordion togglePosition="start" style={{ inlineSize: 'min(100%, 45rem)' }}>
      {groups.map(({ name, count, details }, index) => (
        <AccordionItem key={name} title={`${name} (${count.toLocaleString('en')})`} defaultOpen={index === 0}>
          <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(8rem, 1fr))', gap: 'var(--ads-spacing-16)', margin: 0 }}>
            {details.map(({ label, value }) => (
              <div key={label}>
                <dt className="ads-type-paragraph-xs">{label}</dt>
                <dd className="ads-type-label-sm" style={{ margin: 0, color: 'var(--ads-color-text-strong-950)' }}>{value}</dd>
              </div>
            ))}
          </dl>
        </AccordionItem>
      ))}
    </Accordion>
  )
}
