/**
 * Storybook-only helper: build ArgTypes `table` entries from a component's
 * runtime defaults object, so the Docs "Default" column always matches runtime.
 * Props without a runtime default show "—".
 */
export function argTableFromDefaults<T extends Record<string, unknown>>(defaults: T) {
  const summary = (value: unknown) => typeof value === 'string' ? `'${value}'` : String(value)
  const tables = Object.fromEntries(Object.entries(defaults).map(([name, value]) => [name, {
    defaultValue: { summary: summary(value) },
  }])) as Record<keyof T, { defaultValue: { summary: string } }>
  return { ...tables, none: { defaultValue: { summary: '—' } } }
}
