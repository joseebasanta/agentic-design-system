import { buttonDefaults } from './Button.defaults'

// react-docgen extracts shared descriptions/types; defaults live in ButtonBase.
// Read the same values the runtime uses rather than repeating example args.
export const buttonDefaultTables = Object.fromEntries(
  Object.entries(buttonDefaults).map(([name, value]) => [name, {
    defaultValue: { summary: typeof value === 'string' ? `'${value}'` : String(value) },
  }]),
)
