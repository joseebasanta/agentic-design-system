import { useState } from 'react'
import { Button, Icon, Modal, ModalBody, ModalFooter, ModalHeader, Radio, RadioGroup, TextInput } from '@joseebasanta/agentic-design-system'

const question = 'Why are you canceling?'

/**
 * One question in a modal.
 * - The title asks it, so the group gets the same words as `aria-label` and shows no second title.
 * - "Something else" opens a field right after the options.
 */
export function CancelSurvey({ onSend }: { onSend: (reason: string, details: string) => void }) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [details, setDetails] = useState('')

  return (
    <>
      <Button size="small" appearance="neutral" visualStyle="stroke" aria-haspopup="dialog" onClick={() => setOpen(true)}>Cancel subscription</Button>
      <Modal open={open} onOpenChange={setOpen}>
        <ModalHeader title={question} description="Your answer helps us do better." leadingIcon={<Icon name="question-answer-line" />} />
        <ModalBody>
          <RadioGroup aria-label={question} name="cancel-reason" value={reason} onValueChange={setReason}>
            <Radio value="price" label="It costs too much" />
            <Radio value="other-product" label="I found something that fits better" />
            <Radio value="not-needed" label="I don't need it anymore" />
            <Radio value="other" label="Something else" />
            {reason === 'other' && <TextInput label="Tell us more" sublabel="(Optional)" value={details} onChange={(event) => setDetails(event.target.value)} />}
          </RadioGroup>
        </ModalBody>
        <ModalFooter>
          <Button size="small" appearance="neutral" visualStyle="stroke" onClick={() => setOpen(false)}>Keep my plan</Button>
          <Button size="small" disabled={!reason} onClick={() => { onSend(reason, details); setOpen(false) }}>Continue</Button>
        </ModalFooter>
      </Modal>
    </>
  )
}
