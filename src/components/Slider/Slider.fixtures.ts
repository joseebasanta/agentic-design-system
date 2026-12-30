import { fireEvent } from 'storybook/test'

/** Moves a native slider the way a browser does: many "input" events, and one "change" at the end. */
export function drag(input: HTMLElement, ...values: number[]) {
  for (const value of values) fireEvent.input(input, { target: { value: String(value) } })
  fireEvent(input, new Event('change', { bubbles: true }))
}
