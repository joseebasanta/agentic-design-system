import type { PasswordStrengthLevel } from './PasswordStrength'

/** Runtime defaults shared with the Storybook Default column. */
export const passwordStrengthDefaults = {
  title: 'Must contain:',
  strengthLabel: (strength: PasswordStrengthLevel) => `Password strength: ${strength}`,
  metLabel: 'met',
  unmetLabel: 'not met',
} as const
