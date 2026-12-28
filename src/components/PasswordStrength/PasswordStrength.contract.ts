import type { PasswordStrengthLevel } from './PasswordStrength'

export const passwordStrengthLevels = ['weak', 'moderate', 'strong'] as const

/** Strength of a password that is not empty. An unknown `given` falls back to the rules. */
export function strengthOf(rules: { met: boolean }[], given?: unknown): PasswordStrengthLevel {
  const own = passwordStrengthLevels.find((level) => level === given)
  if (own) return own
  const met = rules.filter((rule) => rule.met).length
  if (rules.length > 0 && met === rules.length) return 'strong'
  return met > rules.length / 2 ? 'moderate' : 'weak'
}

/** Usage problems TypeScript cannot catch. Reported with devWarn; never thrown, and never with the password. */
export function getPasswordStrengthIssues(props: { value?: unknown; requirements?: unknown; strength?: unknown }) {
  const issues: string[] = []
  const { requirements, strength } = props
  if (typeof props.value !== 'string') {
    issues.push('needs value, the password so far. Use an empty string before people type.')
  }
  if (!Array.isArray(requirements) || requirements.length === 0) {
    issues.push('needs requirements, such as [{ label: "At least 8 characters", test: (value) => value.length >= 8 }].')
  } else if (new Set(requirements.map((rule: { label?: unknown }) => rule.label)).size !== requirements.length) {
    issues.push('has two requirements with the same label. Give each rule its own text.')
  }
  if (strength !== undefined && !(passwordStrengthLevels as readonly unknown[]).includes(strength)) {
    issues.push(`strength="${String(strength)}" is not supported, so the rules decide. Use ${passwordStrengthLevels.join(', ')}.`)
  }
  return issues
}
