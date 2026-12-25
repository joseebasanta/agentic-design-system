import { Accordion, AccordionItem, Icon } from '@joseebasanta/agentic-design-system'
import type { IconName } from '@joseebasanta/agentic-design-system'

export type HelpQuestion = {
  question: string
  answer: string
  icon: IconName
}

export type HelpQuestionsProps = {
  /** Most asked first. The first answer starts open. */
  questions: HelpQuestion[]
}

/**
 * A help section built from a list of questions.
 * - The title is the question in the reader's own words, so people can scan for theirs.
 * - The first answer starts open, which shows that the others open too.
 */
export function HelpQuestions({ questions }: HelpQuestionsProps) {
  return (
    <section aria-labelledby="help-title" style={{ inlineSize: 'min(100%, 27.5rem)' }}>
      <h2 id="help-title" className="ads-type-label-lg" style={{ marginBlock: '0 var(--ads-spacing-16)', color: 'var(--ads-color-text-strong-950)' }}>
        Common questions
      </h2>
      <Accordion headingLevel={3}>
        {questions.map(({ question, answer, icon }, index) => (
          <AccordionItem key={question} title={question} leadingIcon={<Icon name={icon} />} defaultOpen={index === 0}>
            {answer}
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  )
}
