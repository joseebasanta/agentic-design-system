import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Button, Icon, StepIndicatorItem, StepIndicatorSidebar, TextInput } from '@joseebasanta/agentic-design-system'

const steps = [
  { name: 'Recipient', title: 'Who do you want to send money to?' },
  { name: 'Amount', title: 'How much do you want to send?' },
  { name: 'Summary', title: 'Is everything right?' },
]

const muted = { margin: 0, color: 'var(--ads-color-text-sub-600)' }

/**
 * A task in steps, with the steps at the side.
 * - A new step moves the focus to its title, so screen readers say where people are.
 * - People can open every step they have seen. Going back keeps the answers and the checks.
 * - After the last step, `step` is one more than the number of steps: all have a check.
 */
export function SendMoney({ onSend, onContact }: { onSend: (transfer: { recipient: string; amount: string }) => void; onContact: () => void }) {
  const [step, setStep] = useState(1)
  // The furthest step so far. The ones before it stay completed when people go back.
  const [reached, setReached] = useState(1)
  const [recipient, setRecipient] = useState('')
  const [amount, setAmount] = useState('')
  const title = useRef<HTMLHeadingElement>(null)
  const shown = useRef(step)
  const sent = reached > steps.length

  useEffect(() => {
    if (shown.current !== step) title.current?.focus()
    shown.current = step
  }, [step])

  function next(event: FormEvent) {
    event.preventDefault()
    if (step === steps.length) onSend({ recipient, amount })
    setStep(step + 1)
    setReached(Math.max(reached, step + 1))
  }

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--ads-spacing-32)', minBlockSize: 420 }}>
      <StepIndicatorSidebar title="Send money" step={step} footer={<>
        <p className="ads-type-paragraph-sm" style={{ ...muted, textAlign: 'center' }}>Do you need help?</p>
        <Button appearance="neutral" visualStyle="stroke" leadingIcon={<Icon name="headphone-line" />} onClick={onContact}>Contact us</Button>
      </>}>
        {steps.map(({ name }, index) => {
          const number = index + 1
          return (
            <StepIndicatorItem key={name} completed={number < reached}
              onClick={!sent && number <= reached && number !== step ? () => setStep(number) : undefined}>{name}</StepIndicatorItem>
          )
        })}
      </StepIndicatorSidebar>
      <form onSubmit={next} style={{ flex: '1 1 280px', maxInlineSize: 400, display: 'grid', alignContent: 'start', gap: 'var(--ads-spacing-24)', paddingBlock: 'var(--ads-spacing-16)' }}>
        <h1 ref={title} tabIndex={-1} className="ads-type-title-h6" style={{ margin: 0, outline: 'none', color: 'var(--ads-color-text-strong-950)' }}>
          {sent ? 'Your money is on its way' : steps[step - 1]!.title}
        </h1>
        {step === 1 && <TextInput label="Name of the recipient" name="recipient" autoComplete="off" required value={recipient} onChange={(event) => setRecipient(event.target.value)} />}
        {step === 2 && <TextInput label="Amount in dollars" name="amount" inputMode="decimal" required value={amount} onChange={(event) => setAmount(event.target.value)} />}
        {step >= 3 && <p className="ads-type-paragraph-md" style={muted}>{sent ? `We sent $${amount} to ${recipient}.` : `You send $${amount} to ${recipient}.`}</p>}
        {!sent && (
          <div style={{ display: 'flex', gap: 'var(--ads-spacing-12)' }}>
            {step > 1 && <Button appearance="neutral" visualStyle="stroke" onClick={() => setStep(step - 1)}>Back</Button>}
            <Button type="submit">{step === steps.length ? 'Send' : 'Continue'}</Button>
          </div>
        )}
      </form>
    </div>
  )
}
