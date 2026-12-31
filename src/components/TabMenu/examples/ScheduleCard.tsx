import { Icon, TabMenu, TabMenuItem, TabPanel, Tabs } from '@joseebasanta/agentic-design-system'
import type { IconName } from '@joseebasanta/agentic-design-system'

export type ScheduleKind = {
  /** Which kind it is, for your code: "meetings". */
  value: string
  name: string
  icon: IconName
  entries: { id: string; title: string; time: string }[]
}

/** A card that shows one kind of appointment at a time. Everything is on the page already, so these are real tabs. */
export function ScheduleCard({ kinds }: { kinds: ScheduleKind[] }) {
  return (
    <section aria-labelledby="schedule-title" style={{ boxSizing: 'border-box', inlineSize: '100%', maxInlineSize: 352, padding: 'var(--ads-spacing-16)', borderRadius: 'var(--ads-radius-16)', background: 'var(--ads-color-bg-white-0)', boxShadow: 'inset 0 0 0 1px var(--ads-color-stroke-soft-200)' }}>
      <h2 id="schedule-title" className="ads-type-label-md" style={{ margin: 0, marginBlockEnd: 'var(--ads-spacing-16)', color: 'var(--ads-color-text-strong-950)' }}>Schedule</h2>
      <Tabs defaultValue={kinds[0]?.value}>
        <TabMenu aria-labelledby="schedule-title">
          {kinds.map(({ value, name, icon }) => (
            <TabMenuItem key={value} value={value} leadingIcon={<Icon name={icon} />}>{name}</TabMenuItem>
          ))}
        </TabMenu>
        {kinds.map(({ value, name, entries }) => (
          <TabPanel key={value} value={value} style={{ marginBlockStart: 'var(--ads-spacing-16)' }}>
            {entries.length === 0
              ? <p className="ads-type-paragraph-sm" style={{ margin: 0, color: 'var(--ads-color-text-sub-600)' }}>No {name.toLowerCase()} today.</p>
              : (
                <ul style={{ display: 'grid', gap: 'var(--ads-spacing-8)', margin: 0, padding: 0, listStyle: 'none' }}>
                  {entries.map(({ id, title, time }) => (
                    <li key={id} style={{ padding: 'var(--ads-spacing-12)', borderRadius: 'var(--ads-radius-12)', background: 'var(--ads-color-bg-weak-50)' }}>
                      <p className="ads-type-label-sm" style={{ margin: 0, color: 'var(--ads-color-text-strong-950)' }}>{title}</p>
                      <p className="ads-type-paragraph-xs" style={{ margin: 0, marginBlockStart: 'var(--ads-spacing-4)', color: 'var(--ads-color-text-sub-600)' }}>{time}</p>
                    </li>
                  ))}
                </ul>
              )}
          </TabPanel>
        ))}
      </Tabs>
    </section>
  )
}
