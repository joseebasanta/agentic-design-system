import { Badge, Checkbox, LinkButton } from '@joseebasanta/agentic-design-system'

/**
 * Settings that need an explanation, saved with the rest of the form.
 * - A badge marks the suggested option. Its word is read with the label.
 * - The link sits outside the label, so opening it does not change the setting.
 */
export function PrivacySettings() {
  return (
    <fieldset style={{ display: 'grid', gap: 'var(--ads-spacing-16)', margin: 0, padding: 0, border: 0 }}>
      <legend className="ads-type-label-sm" style={{ marginBlockEnd: 'var(--ads-spacing-12)' }}>Privacy</legend>
      <Checkbox name="privacy" value="personalized" defaultChecked label="Personalized experience"
        badge={<Badge size="small" color="blue">Advised</Badge>}
        description="Uses your preferences to choose the content you see first."
        actions={<LinkButton size="small" href="#personalization">How we personalize</LinkButton>} />
      <Checkbox name="privacy" value="sharing" label="Data sharing"
        description="Lets our partners use anonymous data to improve their services." />
      <Checkbox name="privacy" value="logging" label="Activity log"
        description="Keeps a list of what you do, so that you can look it up later."
        actions={<LinkButton size="small" href="#activity-log">What the log includes</LinkButton>} />
    </fieldset>
  )
}
