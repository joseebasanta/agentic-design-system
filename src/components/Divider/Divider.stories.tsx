import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { Button, ButtonGroup, ButtonGroupItem, Divider, Icon, IconButton } from '@joseebasanta/agentic-design-system'
import type { DividerProps } from '@joseebasanta/agentic-design-system'
import { dividerDefaults } from './Divider.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { TransferReview } from './examples'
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
    children: { control: 'text' },
  },
} satisfies Meta<DividerProps>
export default meta
type Story = StoryObj<DividerProps>

const gallery = { layout: 'padded', controls: { disable: true } }

/** Try each variant. Text appears only in the text variants. */
export const Playground: Story = {
  tags: ['!manifest'],
  render: ({ children, ...args }) => <div className="divider-story-stack">
    <Divider {...args}>{args.variant === 'line' || args.variant === 'line-spacing' ? undefined : children}</Divider>
  </div>,
}

/**
 * Use a line to separate, and a text variant to name what comes next. In order: line, line with
 * spacing, text and line, text, solid text, and a line with a button.
 */
export const Variants: Story = {
  name: 'Choose a variant',
  parameters: gallery,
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

/** Use `text` to name a group of menu items, and `line-spacing` between items. */
export const InAMenu: Story = {
  name: 'Group menu items',
  parameters: gallery,
  render: () => <div className="divider-story-menu">
    <Divider variant="text">Recipients</Divider>
    <div className="divider-story-item ads-type-paragraph-sm">James Brown</div>
    <Divider variant="line-spacing" />
    <div className="divider-story-item ads-type-paragraph-sm">Sophia Williams</div>
    <Divider variant="line-spacing" />
    <div className="divider-story-item ads-type-paragraph-sm">Arthur Taylor</div>
  </div>,
}

/**
 * Use `solid-text` to name the parts of a longer panel. Give the band an `id` and point the section
 * to it with `aria-labelledby`. Copy `examples/TransferReview.tsx`: it is an example, not a package
 * export.
 */
export const NamedSections: Story = {
  name: 'Name the sections of a panel',
  parameters: gallery,
  render: () => <TransferReview onBack={fn()} onConfirm={fn()} />,
  play: async ({ canvas }: StoryContext<DividerProps>) => {
    await expect(canvas.getByRole('region', { name: 'Recipient' })).toBeVisible()
    await expect(canvas.getByRole('region', { name: 'Bank account' })).toBeVisible()
    await expect(canvas.getAllByRole('separator')).toHaveLength(1)
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

/** Divider text uses text-sub-600 so the 11–12 px uppercase labels meet 4.5:1. */
export const ThemeSurfaces: Story = {
  name: 'Use readable colors in every theme',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="divider-story-stack">{(['light', 'dark'] as const).map(mode =>
    <div key={mode} data-color-scope="" data-color-mode={mode} data-color-brand="blue" data-color-neutral="gray" className="divider-story-theme">
      <Divider variant="text-line">or</Divider>
      <Divider variant="solid-text">{`${mode} mode`}</Divider>
      <Divider />
    </div>)}</div>,
}

/** The nine types of Content Divider, in Figma's order. */
export const TypeMatrix: Story = {
  name: 'Figma Matrix · all types',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="divider-story-types">
    <Divider />
    <Divider variant="line-spacing" />
    <Divider variant="text-line">or</Divider>
    <Divider variant="text">or</Divider>
    <Divider variant="solid-text">Amount & account</Divider>
    <Divider variant="text-line"><IconButton aria-label="Add" icon={<Icon name="add-line" size={20} />} visualStyle="stroke" appearance="neutral" size="x-small" onClick={fn()} /></Divider>
    <Divider variant="text-line"><ButtonGroup size="x-small" aria-label="Steps">
      <ButtonGroupItem iconOnly leadingIcon={<Icon name="arrow-left-s-line" />} onClick={fn()}>Previous step</ButtonGroupItem>
      <ButtonGroupItem iconOnly leadingIcon={<Icon name="add-line" />} onClick={fn()}>Add step</ButtonGroupItem>
      <ButtonGroupItem iconOnly leadingIcon={<Icon name="arrow-right-s-line" />} onClick={fn()}>Next step</ButtonGroupItem>
    </ButtonGroup></Divider>
    <Divider variant="text-line"><Button visualStyle="stroke" appearance="neutral" size="x-small" onClick={fn()}>Add</Button></Divider>
    <Divider variant="text-line"><ButtonGroup size="x-small" aria-label="Insert">
      <ButtonGroupItem onClick={fn()}>Text</ButtonGroupItem>
      <ButtonGroupItem onClick={fn()}>Image</ButtonGroupItem>
      <ButtonGroupItem onClick={fn()}>Table</ButtonGroupItem>
    </ButtonGroup></Divider>
  </div>,
  play: async ({ canvasElement }) => {
    const dividers = [...canvasElement.querySelectorAll<HTMLElement>('.ads-divider')]
    const box = (element: Element) => element.getBoundingClientRect()
    // Heights from Figma. Its plain line has no height there; in code it is the 1 px of the line.
    await expect(dividers.map(divider => Math.round(box(divider).height))).toEqual([1, 4, 12, 24, 28, 32, 32, 32, 32])
    // The spaced line is 1 px in the middle of 4 px, and nothing else is painted.
    const line = getComputedStyle(dividers[1], '::before')
    await expect([line.height, line.width]).toEqual(['1px', `${box(dividers[1]).width}px`])
    await expect(getComputedStyle(dividers[1]).borderTopWidth).toBe('0px')
    // Text starts 8 px and 20 px from the edge.
    for (const [index, start] of [[3, 8], [4, 20]]) {
      await expect(Math.round(box(dividers[index].firstElementChild!).left - box(dividers[index]).left)).toBe(start)
    }
    // Content is centered, 10 px from each line, and the lines have the same length.
    for (const divider of dividers.filter(({ classList }) => classList.contains('ads-divider--text-line'))) {
      const [before, after] = [...divider.querySelectorAll(':scope > .ads-divider__rule')].map(box)
      const content = box(divider.children[1])
      await expect(Math.round(content.left - before.right)).toBe(10)
      await expect(Math.round(after.left - content.right)).toBe(10)
      await expect(Math.abs(before.width - after.width)).toBeLessThan(1)
      await expect(before.height).toBe(1)
    }
  },
}

export const LongText: Story = {
  name: 'Wrap on a narrow screen',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="divider-story-narrow">{(['text-line', 'text', 'solid-text'] as const).map(variant =>
    <Divider key={variant} variant={variant}>Or continue with an averyverylongcompanyname account</Divider>)}</div>,
  play: async ({ canvasElement }) => {
    for (const divider of canvasElement.querySelectorAll('.ads-divider')) await expect(divider.scrollWidth).toBeLessThanOrEqual(160)
  },
}
