import { useId } from 'react'
import { Avatar, Button, Divider, Icon, LinkButton } from '@joseebasanta/agentic-design-system'

export type TransferReviewProps = {
  onBack: () => void
  onConfirm: () => void
}

const row = { display: 'flex', alignItems: 'center', gap: 'var(--ads-spacing-12)', padding: 'var(--ads-spacing-16)' }
const muted = { margin: 0, color: 'var(--ads-color-text-sub-600)' }

/**
 * The last step of a transfer, in named sections.
 * - Each band names the section below it: the section points to the band with aria-labelledby.
 * - The plain line only separates the buttons, so it has no text.
 */
export function TransferReview({ onBack, onConfirm }: TransferReviewProps) {
  const id = useId()
  return (
    <div style={{
      maxInlineSize: '25rem', overflow: 'hidden', border: '1px solid var(--ads-color-stroke-soft-200)',
      borderRadius: 'var(--ads-radius-16)', background: 'var(--ads-color-bg-white-0)', color: 'var(--ads-color-text-strong-950)',
    }}>
      <section aria-labelledby={`${id}-recipient`}>
        <Divider variant="solid-text" id={`${id}-recipient`}>Recipient</Divider>
        <div style={row}>
          <Avatar size={40} name="James Brown" aria-hidden="true" />
          <div style={{ flex: 1, minInlineSize: 0 }}>
            <p className="ads-type-label-sm" style={{ margin: 0 }}>James Brown</p>
            <p className="ads-type-paragraph-xs" style={muted}>james@example.com</p>
          </div>
          <LinkButton href="#recipient" size="small" aria-label="Edit recipient">Edit</LinkButton>
        </div>
      </section>
      <section aria-labelledby={`${id}-account`}>
        <Divider variant="solid-text" id={`${id}-account`}>Bank account</Divider>
        <div style={row}>
          <Icon name="bank-line" size={20} />
          <div style={{ flex: 1, minInlineSize: 0 }}>
            <p className="ads-type-label-sm" style={{ margin: 0 }}>Example Bank</p>
            <p className="ads-type-paragraph-xs" style={muted}>Account ending in 9876</p>
          </div>
          <LinkButton href="#account" size="small" aria-label="Edit bank account">Edit</LinkButton>
        </div>
      </section>
      <Divider />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--ads-spacing-12)', padding: 'var(--ads-spacing-16)' }}>
        <Button visualStyle="stroke" appearance="neutral" size="small" fullWidth onClick={onBack}>Back</Button>
        <Button size="small" fullWidth onClick={onConfirm}>Confirm</Button>
      </div>
    </div>
  )
}
