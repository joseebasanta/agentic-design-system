import { useState } from 'react'
import {
  Avatar, Button, Divider, Drawer, DrawerBody, DrawerFooter, DrawerHeader, DrawerSection, Icon,
} from '@joseebasanta/agentic-design-system'

export type TransactionDetailsProps = {
  transaction: { amount: string; account: string; name: string; reference: string; details: Record<string, string> }
  onRepeat: () => void
  onShare: () => void
}

/**
 * Details of one item in a list, while the list stays behind.
 * - Titled sections split the content, so the header needs no line.
 * - There is no "Close" button in the footer, because the header has one.
 */
export function TransactionDetails({ transaction, onRepeat, onShare }: TransactionDetailsProps) {
  const [open, setOpen] = useState(false)
  const details = Object.entries(transaction.details)

  return (
    <>
      <Button appearance="neutral" visualStyle="stroke" size="small" aria-haspopup="dialog" onClick={() => setOpen(true)}>View transaction</Button>
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerHeader title="Transaction details" />
        <DrawerBody>
          <DrawerSection title="Amount & account">
            <p className="ads-type-title-h5" style={{ margin: 0 }}>{transaction.amount}</p>
            <p className="ads-type-paragraph-sm" style={{ margin: 0, color: 'var(--ads-color-text-sub-600)' }}>{transaction.account}</p>
          </DrawerSection>
          <DrawerSection title="To">
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--ads-spacing-16)' }}>
              <Avatar name={transaction.name} size={48} />
              <div>
                <p className="ads-type-label-md" style={{ margin: 0 }}>{transaction.name}</p>
                <p className="ads-type-paragraph-sm" style={{ margin: 0, color: 'var(--ads-color-text-sub-600)' }}>{transaction.reference}</p>
              </div>
            </div>
          </DrawerSection>
          <DrawerSection title="Details">
            <dl style={{ display: 'grid', gap: 'var(--ads-spacing-12)', margin: 0 }}>
              {details.map(([term, value], index) => (
                <div key={term} style={{ display: 'grid', gap: 'var(--ads-spacing-4)' }}>
                  <dt className="ads-type-paragraph-xs" style={{ color: 'var(--ads-color-text-sub-600)' }}>{term}</dt>
                  <dd className="ads-type-label-sm" style={{ margin: 0, overflowWrap: 'anywhere' }}>{value}</dd>
                  {index < details.length - 1 && <dd aria-hidden="true" style={{ margin: 0, paddingBlockStart: 'var(--ads-spacing-8)' }}><Divider /></dd>}
                </div>
              ))}
            </dl>
          </DrawerSection>
        </DrawerBody>
        <DrawerFooter>
          <Button appearance="neutral" visualStyle="stroke" leadingIcon={<Icon name="refresh-line" size={20} />} onClick={onRepeat}>Repeat</Button>
          <Button appearance="neutral" visualStyle="stroke" leadingIcon={<Icon name="share-line" size={20} />} onClick={onShare}>Share</Button>
        </DrawerFooter>
      </Drawer>
    </>
  )
}
