import { useState } from 'react'
import { CompactButton, HintText, Icon, Label } from '@joseebasanta/agentic-design-system'

interface RoleFieldProps {
  /** Role chosen now, or an empty string. */
  value: string
  onChange: (role: string) => void
  /** What to fix, or undefined. */
  error?: string
}

const roles = ['Viewer', 'Editor', 'Admin']

/**
 * A native select with the same label and hint as a TextInput.
 * - `htmlFor` and `id` connect the label. `aria-describedby` connects the hint or the error.
 * - The info button opens an explanation in the page, so it also works on a phone.
 */
export function RoleField({ value, onChange, error }: RoleFieldProps) {
  const [explained, setExplained] = useState(false)
  return (
    <div style={{ display: 'grid', gap: 'var(--ads-spacing-4)', inlineSize: 'min(100%, 20rem)' }}>
      <Label htmlFor="role" required info={
        <CompactButton size="medium" icon={<Icon name="information-line" size={20} />} aria-label="About roles"
          aria-expanded={explained} aria-controls="role-about" onClick={() => setExplained(!explained)} />
      }>Role</Label>
      <p id="role-about" hidden={!explained} className="ads-type-paragraph-xs"
        style={{ margin: 0, color: 'var(--ads-color-text-sub-600)' }}>
        Viewers can read. Editors can also change things. Admins can also invite people and pay.
      </p>
      <select id="role" required value={value} onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined} aria-describedby="role-message" className="ads-type-paragraph-sm"
        style={{
          blockSize: 40, paddingInline: 'var(--ads-spacing-10)', borderRadius: 'var(--ads-radius-10)',
          border: `1px solid var(${error ? '--ads-color-state-error-base' : '--ads-color-stroke-soft-200'})`,
          background: 'var(--ads-color-bg-white-0)', color: 'var(--ads-color-text-strong-950)',
        }}>
        <option value="">Choose a role</option>
        {roles.map((role) => <option key={role}>{role}</option>)}
      </select>
      <HintText id="role-message" appearance={error ? 'error' : 'neutral'}>{error ?? 'You can change it later.'}</HintText>
    </div>
  )
}
