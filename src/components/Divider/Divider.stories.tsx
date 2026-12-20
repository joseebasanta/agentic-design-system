import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { Button, Divider, Icon, IconButton } from '@joseebasanta/agentic-design-system'
import type { DividerProps } from '@joseebasanta/agentic-design-system'
import { dividerDefaults } from './Divider.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import './Divider.stories.css'

const defaultTables = argTableFromDefaults(dividerDefaults)

const meta = {
  title: 'Components/Divider',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'layout'],
  component: Divider,
  parameters: { layout: 'padded' },
  args: { variant: dividerDefaults.variant, children: 'or' },
  argTypes: {
    variant: { control: 'select', options: ['line', 'line-spacing', 'text-line', 'text', 'solid-text'], table: defaultTables.variant },
    children: { control: 'text', if: { arg: 'variant', neq: 'line' } },
  },
} satisfies Meta<DividerProps>
export default meta
type Story = StoryObj<DividerProps>

export const Playground: Story = {
  render: ({ children, ...args }) => <div className="divider-story-stack">
    <Divider {...args}>{args.variant === 'line' || args.variant === 'line-spacing' ? undefined : children}</Divider>
  </div>,
}

const gallery = { layout: 'padded', controls: { disable: true } }

export const Variants: Story = {
  name: 'Figma Matrix · types',
  parameters: { ...gallery, docs: { description: { story: 'Line, line with spacing, text and line, text, solid text, and text and line with a button in the center.' } } },
  render: () => <div className="divider-story-stack">
    <Divider />
    <Divider variant="line-spacing" />
    <Divider variant="text-line">or</Divider>
    <Divider variant="text">or</Divider>
    <Divider variant="solid-text">Amount & account</Divider>
    <Divider variant="text-line"><IconButton aria-label="Add section" icon={<Icon name="add-line" size={20} />} visualStyle="stroke" appearance="neutral" size="x-small" onClick={fn()} /></Divider>
    <Divider variant="text-line"><Button visualStyle="stroke" appearance="neutral" size="x-small" onClick={fn()}>Add</Button></Divider>
  </div>,
  play: async ({ canvas, canvasElement }: StoryContext<DividerProps>) => {
    const separators = canvas.getAllByRole('separator')
    await expect(separators).toHaveLength(2)
    await expect(Math.round(separators[0].getBoundingClientRect().height)).toBe(1)
    await expect(Math.round(separators[1].getBoundingClientRect().height)).toBe(4)
    await expect(canvas.getAllByText('or')).toHaveLength(2)
    await expect(canvas.getByRole('button', { name: 'Add section' })).toBeVisible()
    const rules = canvasElement.querySelectorAll('.ads-divider__rule[aria-hidden="true"]')
    await expect(rules.length).toBe(6)
  },
}

export const InAMenu: Story = {
  name: 'Group items in a menu',
  parameters: { ...gallery, docs: { description: { story: 'line-spacing separates groups of menu items; text labels a group.' } } },
  render: () => <div className="divider-story-menu">
    <Divider variant="text">Recipients</Divider>
    <div className="divider-story-item ads-type-paragraph-sm">James Brown</div>
    <Divider variant="line-spacing" />
    <div className="divider-story-item ads-type-paragraph-sm">Sophia Williams</div>
    <Divider variant="line-spacing" />
    <div className="divider-story-item ads-type-paragraph-sm">Arthur Taylor</div>
  </div>,
}

export const ThemeSurfaces: Story = {
  name: 'Use readable colors in every theme',
  parameters: { ...gallery, docs: { description: { story: 'Divider text uses text-sub-600 so the 11–12 px uppercase labels meet 4.5:1.' } } },
  render: () => <div className="divider-story-stack">{(['light', 'dark'] as const).map(mode =>
    <div key={mode} data-color-scope="" data-color-mode={mode} data-color-brand="blue" data-color-neutral="gray" className="divider-story-theme">
      <Divider variant="text-line">or</Divider>
      <Divider variant="solid-text">{`${mode} mode`}</Divider>
      <Divider />
    </div>)}</div>,
}
