import { useId } from 'react'
import { Avatar, Button, Icon } from '@joseebasanta/agentic-design-system'
import type { AvatarColor } from '@joseebasanta/agentic-design-system'

export type Recipient = {
  id: string
  name: string
  contact: string
  photo?: string
  color?: AvatarColor
  favorite?: boolean
}

export type RecipientListProps = {
  recipients: Recipient[]
  onAdd: () => void
}

/**
 * People you can send money to.
 * - The name is written next to each avatar, so the avatar is `aria-hidden`.
 * - The star is only a picture, so the favorite is also said in words for screen readers.
 * - Someone without a photo gets initials, on a color that stays the same everywhere.
 */
export function RecipientList({ recipients, onAdd }: RecipientListProps) {
  const headingId = useId()
  return (
    <section
      aria-labelledby={headingId}
      style={{
        display: 'grid', gap: 'var(--ads-spacing-16)', inlineSize: 'min(100%, 22rem)', boxSizing: 'border-box',
        padding: 'var(--ads-spacing-16)', borderRadius: 'var(--ads-radius-16)',
        backgroundColor: 'var(--ads-color-bg-white-0)', boxShadow: 'var(--ads-shadow-regular-shadow-medium)',
      }}
    >
      <h2 id={headingId} className="ads-type-subheading-xs" style={{ margin: 0, color: 'var(--ads-color-text-sub-600)' }}>Saved recipients</h2>
      <ul role="list" style={{ display: 'grid', gap: 'var(--ads-spacing-24)', margin: 0, padding: 0, listStyle: 'none' }}>
        {recipients.map(({ id, name, contact, photo, color, favorite }) => (
          <li key={id} aria-label={favorite ? `${name}, favorite` : name} style={{ display: 'flex', alignItems: 'center', gap: 'var(--ads-spacing-12)' }}>
            <Avatar aria-hidden name={name} src={photo} color={color} topStatus={favorite ? 'favorite' : undefined} />
            <div style={{ display: 'grid', gap: 'var(--ads-spacing-4)' }}>
              <span className="ads-type-label-sm" style={{ color: 'var(--ads-color-text-strong-950)' }}>{name}</span>
              <span className="ads-type-paragraph-xs" style={{ color: 'var(--ads-color-text-sub-600)' }}>{contact}</span>
            </div>
          </li>
        ))}
      </ul>
      <Button size="x-small" appearance="neutral" visualStyle="stroke" fullWidth leadingIcon={<Icon name="add-line" size={20} />} onClick={onAdd}>New recipient</Button>
    </section>
  )
}
