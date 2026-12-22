import { useState } from 'react'
import { Checkbox } from '@joseebasanta/agentic-design-system'

const channels = ['Email', 'Push', 'SMS'] as const
type Channel = typeof channels[number]

/**
 * A parent checkbox for a group.
 * - Indeterminate (mixed) while some, but not all, children are checked.
 * - Activating the parent selects all, or clears all when all are selected.
 * - Group the options with a fieldset and legend.
 */
export function NotificationChannels() {
  const [selected, setSelected] = useState<Set<Channel>>(new Set(['Email']))
  const all = selected.size === channels.length
  const some = selected.size > 0 && !all

  function toggle(channel: Channel, checked: boolean) {
    const next = new Set(selected)
    if (checked) next.add(channel)
    else next.delete(channel)
    setSelected(next)
  }

  return (
    <fieldset style={{ display: 'grid', gap: 'var(--ads-spacing-12)', margin: 0, padding: 0, border: 0 }}>
      <legend className="ads-type-label-sm" style={{ marginBlockEnd: 'var(--ads-spacing-8)' }}>Notify me by</legend>
      <Checkbox label="All notifications" checked={all} indeterminate={some}
        onChange={() => setSelected(all ? new Set() : new Set(channels))} />
      <div style={{ display: 'grid', gap: 'var(--ads-spacing-12)', paddingInlineStart: 'var(--ads-spacing-24)' }}>
        {channels.map(channel => <Checkbox key={channel} label={channel} checked={selected.has(channel)}
          onChange={(event) => toggle(channel, event.target.checked)} />)}
      </div>
    </fieldset>
  )
}
