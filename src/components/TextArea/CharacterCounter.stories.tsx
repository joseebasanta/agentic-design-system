import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { CharacterCounter } from '@joseebasanta/agentic-design-system'
import type { CharacterCounterProps } from '@joseebasanta/agentic-design-system'
import { characterCounterDefaults } from './TextArea.defaults'
import { getCharacterCounterIssues } from './TextArea.contract'
import { argTableFromDefaults } from '../../storybook/argTable'
import { PageDescription } from './examples'
import './TextArea.stories.css'

const defaultTables = argTableFromDefaults(characterCounterDefaults)

const meta = {
  title: 'Components/TextArea/CharacterCounter',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-charactercounter',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'forms'],
  component: CharacterCounter,
  parameters: { layout: 'padded' },
  args: { count: 12, limit: 200, ...characterCounterDefaults },
  argTypes: {
    count: { control: 'number' },
    limit: { control: 'number' },
    disabled: { control: 'boolean', table: defaultTables.disabled },
    countLabel: { control: false },
    ref: { control: false },
  },
} satisfies Meta<CharacterCounterProps>
export default meta
type Story = StoryObj<CharacterCounterProps>

/** Set `count` above `limit` to see the red one. */
export const Playground: Story = { tags: ['!manifest'] }

/**
 * Put it under a field that has no counter, and connect it with `aria-describedby`. TextArea has its
 * own. Copy `examples/PageDescription.tsx`: it is an example, not a package export.
 */
export const UnderAField: Story = {
  name: 'Under another field',
  parameters: { controls: { disable: true } },
  render: () => <div className="text-area-story-stack">
    <PageDescription title="Plans and prices" description="Compare our plans, and change or cancel yours at any time." />
  </div>,
  play: async ({ canvas, userEvent }: StoryContext<CharacterCounterProps>) => {
    const title = canvas.getByRole('textbox', { name: 'Page title' })
    await expect(title).toHaveAccessibleDescription('44 characters left')
    await userEvent.type(title, ' 2027')
    await expect(canvas.getByText('21/60')).toBeVisible()
    await expect(title).toHaveAccessibleDescription('39 characters left')
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

export const States: Story = {
  name: 'Figma Matrix · states',
  tags: ['test-only', '!manifest'],
  parameters: { controls: { disable: true } },
  render: () => <div style={{ display: 'grid', justifyItems: 'start', gap: 24 }}>
    <CharacterCounter count={0} limit={200} />
    <CharacterCounter count={201} limit={200} />
    <div role="group" aria-disabled="true" aria-label="Disabled"><CharacterCounter count={0} limit={200} disabled /></div>
  </div>,
  play: async ({ canvas }: StoryContext<CharacterCounterProps>) => {
    await expect(canvas.getByText('1 character too many')).toBeInTheDocument()
    await expect(canvas.getByText('201/200').getBoundingClientRect().height).toBeLessThanOrEqual(14)
    await expect(getCharacterCounterIssues({ count: 0, limit: 200 })).toEqual([])
    await expect(getCharacterCounterIssues({ count: 1.5, limit: 0 })).toHaveLength(2)
  },
}
