import type { ReactNode } from 'react'
import { CompactButton, Icon, StepIndicator, StepIndicatorItem } from '@joseebasanta/agentic-design-system'

export type OnboardingHeaderProps = {
  logo: ReactNode
  /** The step people are on, starting at 1. */
  step: number
  /** Every step has its own page. */
  steps: { name: string; href: string }[]
  onLeave: () => void
}

/**
 * The bar above a sign-up of several pages.
 * Completed steps are links, so people can go back and change an answer. The next ones are not:
 * their pages need the answers before them.
 */
export function OnboardingHeader({ logo, step, steps, onLeave }: OnboardingHeaderProps) {
  return (
    <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--ads-spacing-24)', padding: 'var(--ads-spacing-24)', borderRadius: 'var(--ads-radius-16)', background: 'var(--ads-color-bg-white-0)' }}>
      <div style={{ flex: 'none' }}>{logo}</div>
      <StepIndicator step={step} aria-label="Sign up">
        {steps.map(({ name, href }, index) => (
          <StepIndicatorItem key={href} href={index + 1 < step ? href : undefined}>{name}</StepIndicatorItem>
        ))}
      </StepIndicator>
      <CompactButton icon={<Icon name="close-line" />} aria-label="Leave the sign up" visualStyle="ghost" onClick={onLeave} />
    </header>
  )
}
