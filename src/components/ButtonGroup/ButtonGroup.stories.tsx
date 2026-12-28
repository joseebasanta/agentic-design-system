import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { ButtonGroup, ButtonGroupItem, Divider, Icon } from '@joseebasanta/agentic-design-system'
import type { ButtonGroupProps } from '@joseebasanta/agentic-design-system'
import { buttonGroupDefaults } from './ButtonGroup.defaults'
import { buttonGroupSizes } from './ButtonGroup.contract'
import { argTableFromDefaults } from '../../storybook/argTable'
import { CardPager, PostActions, SalesByRange } from './examples'
import './ButtonGroup.stories.css'

const defaultTables = argTableFromDefaults(buttonGroupDefaults)

const meta = {
  title: 'Components/ButtonGroup/ButtonGroup',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-buttongroup',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'actions'],
  component: ButtonGroup,
  parameters: { layout: 'padded' },
  args: {
    'aria-label': 'View',
    size: buttonGroupDefaults.size,
    fullWidth: buttonGroupDefaults.fullWidth,
  },
  argTypes: {
    'aria-label': { control: 'text' },
    size: { control: 'inline-radio', options: buttonGroupSizes, table: defaultTables.size },
    fullWidth: { control: 'boolean', table: defaultTables.fullWidth },
    children: { control: false },
  },
} satisfies Meta<ButtonGroupProps>
export default meta
type Story = StoryObj<ButtonGroupProps>

const gallery = { layout: 'padded', controls: { disable: true } }

/** Try the sizes and the full width. */
export const Playground: Story = {
  tags: ['!manifest'],
  render: (args) => (
    <ButtonGroup {...args}>
      <ButtonGroupItem aria-pressed leadingIcon={<Icon name="layout-grid-line" />} onClick={fn()}>Grid</ButtonGroupItem>
      <ButtonGroupItem aria-pressed={false} leadingIcon={<Icon name="list-check" />} onClick={fn()}>List</ButtonGroupItem>
      <ButtonGroupItem aria-pressed={false} leadingIcon={<Icon name="layout-2-line" />} onClick={fn()}>Gallery</ButtonGroupItem>
    </ButtonGroup>
  ),
}

/**
 * The most common use: one option is always on, and the content below changes at once.
 * Copy `examples/SalesByRange.tsx`: it is an example, not a package export.
 */
export const PickOne: Story = {
  name: 'Pick a time range',
  parameters: gallery,
  render: () => <SalesByRange />,
  play: async ({ canvas, userEvent }: StoryContext<ButtonGroupProps>) => {
    await expect(canvas.getByRole('group', { name: 'Time range' })).toBeVisible()
    const pressed = () => canvas.getAllByRole('button', { pressed: true }).map(button => button.textContent)
    await expect(pressed()).toEqual(['1W'])
    await userEvent.click(canvas.getByRole('button', { name: '1M' }))
    await expect(pressed()).toEqual(['1M'])
    await expect(canvas.getByText('$36,410')).toBeVisible()
    // Every button is a tab stop, and Enter and Space work.
    await userEvent.tab()
    await expect(canvas.getByRole('button', { name: '3M' })).toHaveFocus()
    await userEvent.keyboard(' ')
    await expect(pressed()).toEqual(['3M'])
    // fullWidth: every button has the same width.
    const widths = canvas.getAllByRole('button').map(button => Math.round(button.getBoundingClientRect().width))
    await expect(Math.max(...widths) - Math.min(...widths)).toBeLessThanOrEqual(1)
  },
}

/**
 * Small actions on the same thing. Only the one that turns on and off has `aria-pressed`.
 * Copy `examples/PostActions.tsx`: it is an example, not a package export.
 */
export const RelatedActions: Story = {
  name: 'Act on a post',
  parameters: gallery,
  render: () => <PostActions onComment={fn()} onShare={fn()} />,
  play: async ({ canvas, userEvent }: StoryContext<ButtonGroupProps>) => {
    const like = canvas.getByRole('button', { name: 'Like' })
    await expect(like).toHaveAttribute('aria-pressed', 'false')
    await userEvent.click(like)
    await expect(like).toHaveAttribute('aria-pressed', 'true')
    await expect(canvas.getByRole('button', { name: 'Share' })).not.toHaveAttribute('aria-pressed')
  },
}

/**
 * Show only icons when everyone knows them, such as arrows. The label stays for screen readers.
 * Copy `examples/CardPager.tsx`: it is an example, not a package export.
 */
export const PreviousNext: Story = {
  name: 'Go to the previous or next card',
  parameters: gallery,
  render: () => <CardPager cards={['Savings card', 'Travel card']} />,
  play: async ({ canvas, userEvent }: StoryContext<ButtonGroupProps>) => {
    const previous = canvas.getByRole('button', { name: 'Previous card' })
    const next = canvas.getByRole('button', { name: 'Next card' })
    await userEvent.click(previous)
    await expect(canvas.getByText('Savings card, 1 of 2')).toBeVisible()
    next.focus()
    await userEvent.keyboard('{Enter}')
    await expect(canvas.getByText('Travel card, 2 of 2')).toBeVisible()
    // The end is reached: the button keeps focus and does nothing.
    await expect(next).toHaveFocus()
    await expect(next).toHaveAttribute('aria-disabled', 'true')
    await userEvent.keyboard('{Enter}')
    await expect(canvas.getByText('Travel card, 2 of 2')).toBeVisible()
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

export const SizeMatrix: Story = {
  name: 'Figma Matrix · sizes and quantity',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="button-group-story-sizes">{[6, 5, 4, 3, 2].flatMap(quantity => buttonGroupSizes.map(size =>
    <ButtonGroup key={`${quantity}-${size}`} size={size} aria-label={`${quantity} buttons, ${size}`}>
      {Array.from({ length: quantity }, (_, index) => <ButtonGroupItem key={index} onClick={fn()}>Button</ButtonGroupItem>)}
    </ButtonGroup>))}</div>,
  play: async ({ canvasElement }) => {
    const heights = { small: 36, 'x-small': 32, '2x-small': 24 }
    for (const size of buttonGroupSizes) {
      for (const group of canvasElement.querySelectorAll(`.ads-button-group--${size}`)) {
        const box = group.getBoundingClientRect()
        const items = [...group.querySelectorAll('button')].map(item => item.getBoundingClientRect())
        await expect(box.height).toBe(heights[size])
        // The border and the lines add no width.
        await expect(Math.abs(box.width - items.reduce((sum, item) => sum + item.width, 0))).toBeLessThan(0.5)
      }
    }
  },
}

export const Layouts: Story = {
  name: 'Wrap labels, mirror, and sit in a divider',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="button-group-story-stack">
    <div style={{ inlineSize: 288 }}>
      <ButtonGroup aria-label="Narrow">
        <ButtonGroupItem leadingIcon={<Icon name="calendar-line" />} onClick={fn()}>Last 7 days</ButtonGroupItem>
        <ButtonGroupItem onClick={fn()}>February 4 to February 11, 2026</ButtonGroupItem>
      </ButtonGroup>
    </div>
    <div style={{ inlineSize: 280 }}>
      <ButtonGroup aria-label="Phone">
        <ButtonGroupItem leadingIcon={<Icon name="heart-3-line" />} onClick={fn()}>Like</ButtonGroupItem>
        <ButtonGroupItem leadingIcon={<Icon name="chat-3-line" />} onClick={fn()}>Comment</ButtonGroupItem>
        <ButtonGroupItem leadingIcon={<Icon name="share-forward-line" />} onClick={fn()}>Share</ButtonGroupItem>
      </ButtonGroup>
    </div>
    <div dir="rtl">
      <ButtonGroup aria-label="Right to left">
        <ButtonGroupItem aria-pressed onClick={fn()}>First</ButtonGroupItem>
        <ButtonGroupItem aria-pressed={false} trailingIcon={<Icon name="arrow-down-s-line" />} onClick={fn()}>Second</ButtonGroupItem>
        <ButtonGroupItem aria-pressed={false} disabled onClick={fn()}>Third</ButtonGroupItem>
      </ButtonGroup>
    </div>
    <div style={{ inlineSize: 400 }}>
      <Divider variant="text-line">
        <ButtonGroup size="x-small" aria-label="In a divider">
          <ButtonGroupItem iconOnly leadingIcon={<Icon name="arrow-left-s-line" />} onClick={fn()}>Previous</ButtonGroupItem>
          <ButtonGroupItem iconOnly leadingIcon={<Icon name="add-line" />} onClick={fn()}>Add</ButtonGroupItem>
          <ButtonGroupItem iconOnly leadingIcon={<Icon name="arrow-right-s-line" />} onClick={fn()}>Next</ButtonGroupItem>
        </ButtonGroup>
      </Divider>
    </div>
  </div>,
  play: async ({ canvas }: StoryContext<ButtonGroupProps>) => {
    const narrow = canvas.getByRole('group', { name: 'Narrow' })
    await expect(narrow.scrollWidth).toBeLessThanOrEqual(288)
    await expect(narrow.getBoundingClientRect().height).toBeGreaterThan(36)
    // On a phone the padding shrinks before a label can touch the border.
    const phone = canvas.getByRole('group', { name: 'Phone' }).getBoundingClientRect()
    await expect([phone.width, phone.height]).toEqual([280, 36])
    await expect(phone.right - canvas.getByText('Share').getBoundingClientRect().right).toBeGreaterThanOrEqual(4)
    // The round corners are on the right for the first button.
    const first = getComputedStyle(canvas.getByRole('button', { name: 'First' }))
    await expect([first.borderTopLeftRadius, first.borderTopRightRadius]).toEqual(['0px', '8px'])
    await expect(canvas.getByRole('group', { name: 'In a divider' }).getBoundingClientRect().width).toBe(96)
  },
}

export const ThemeSurfaces: Story = {
  name: 'Use readable colors in every theme',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="button-group-story-themes">{(['gray', 'slate'] as const).flatMap(neutral => (['light', 'dark'] as const).map(mode =>
    <div key={`${neutral}-${mode}`} data-color-scope="" data-color-mode={mode} data-color-brand="blue" data-color-neutral={neutral} className="button-group-story-theme">
      <ButtonGroup aria-label={`${neutral} ${mode} view`}>
        <ButtonGroupItem aria-pressed leadingIcon={<Icon name="layout-grid-line" />} onClick={fn()}>Grid</ButtonGroupItem>
        <ButtonGroupItem aria-pressed={false} leadingIcon={<Icon name="list-check" />} onClick={fn()}>List</ButtonGroupItem>
        <ButtonGroupItem disabled leadingIcon={<Icon name="layout-2-line" />} onClick={fn()}>Gallery</ButtonGroupItem>
      </ButtonGroup>
      <ButtonGroup size="x-small" aria-label={`${neutral} ${mode} text style`}>
        <ButtonGroupItem aria-expanded={false} trailingIcon={<Icon name="arrow-down-s-line" />} onClick={fn()}>Inter</ButtonGroupItem>
        <ButtonGroupItem aria-pressed iconOnly leadingIcon={<Icon name="bold" />} onClick={fn()}>Bold</ButtonGroupItem>
        <ButtonGroupItem aria-pressed={false} iconOnly leadingIcon={<Icon name="italic" />} onClick={fn()}>Italic</ButtonGroupItem>
        <ButtonGroupItem aria-pressed iconOnly leadingIcon={<Icon name="underline" />} onClick={fn()}>Underline</ButtonGroupItem>
      </ButtonGroup>
    </div>))}</div>,
}
