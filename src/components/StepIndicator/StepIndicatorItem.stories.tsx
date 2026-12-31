import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { StepIndicator, StepIndicatorItem } from '@joseebasanta/agentic-design-system'
import './StepIndicator.stories.css'

const meta = {
  title: 'Components/StepIndicator/StepIndicatorItem',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-stepindicatoritem',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'actions'],
  component: StepIndicatorItem,
  parameters: { layout: 'padded' },
  args: { children: 'Personal' },
  argTypes: {
    children: { control: 'text' }, href: { control: 'text' }, completed: { control: 'boolean' },
    onClick: { control: false }, ref: { control: false },
  },
  render: (args) => (
    <StepIndicator step={2} aria-label="Sign up">
      <StepIndicatorItem {...args} />
      <StepIndicatorItem>Role</StepIndicatorItem>
    </StepIndicator>
  ),
} satisfies Meta<typeof StepIndicatorItem>
export default meta
type Story = StoryObj<typeof meta>

/** Always put it inside StepIndicator or StepIndicatorSidebar, which give it its number and state. */
export const Playground: Story = { tags: ['!manifest'] }

function Checkout() {
  const [step, setStep] = useState(3)
  return (
    <StepIndicator step={step} aria-label="Checkout">
      {['Address', 'Payment', 'Summary'].map((name, index) => (
        <StepIndicatorItem key={name} onClick={index + 1 < step ? () => setStep(index + 1) : undefined}>{name}</StepIndicatorItem>
      ))}
    </StepIndicator>
  )
}

/** Let people press a completed step to go back. Leave `onClick` out on the ones they cannot open yet. */
export const GoBack: Story = {
  name: 'Go back to a step',
  parameters: { controls: { disable: true } },
  render: () => <Checkout />,
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getAllByRole('button')).toHaveLength(2)
    await userEvent.click(canvas.getByRole('button', { name: '2 Payment completed' }))
    await expect(canvas.getAllByRole('button')).toHaveLength(1)
    await expect(canvas.getByRole('list').querySelector('[aria-current]')).toHaveTextContent('2Payment')
    await userEvent.click(canvas.getByRole('button', { name: '1 Address completed' }))
    await userEvent.click(canvas.getByText('Summary'))
    await expect(canvas.getByRole('list').querySelector('[aria-current]')).toHaveTextContent('1Address')
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

export const Elements: Story = {
  name: 'Be a link, a button or text',
  tags: ['test-only', '!manifest'],
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="step-story-stack">
      {(['horizontal', 'vertical'] as const).map((orientation) => (
        <StepIndicator key={orientation} step={3} orientation={orientation} aria-label={orientation} style={orientation === 'vertical' ? { inlineSize: 232 } : undefined}>
          <StepIndicatorItem href={`#${orientation}`}>Link</StepIndicatorItem>
          <StepIndicatorItem onClick={() => {}}>Button</StepIndicatorItem>
          <StepIndicatorItem>Text</StepIndicatorItem>
          <StepIndicatorItem>Waiting</StepIndicatorItem>
        </StepIndicator>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const list of canvasElement.querySelectorAll('ol')) {
      const elements = [...list.querySelectorAll('.ads-step-indicator-item')]
      await expect(elements.map((element) => element.tagName)).toEqual(['A', 'BUTTON', 'SPAN', 'SPAN'])
      // The element makes no difference to the look.
      await expect(new Set(elements.map((element) => element.getBoundingClientRect().height)).size).toBe(1)
      await expect(new Set(elements.map((element) => getComputedStyle(element).font)).size).toBe(1)
      for (const element of elements.slice(0, 2)) await expect(element.getBoundingClientRect().height).toBeGreaterThanOrEqual(24)
    }
  },
}
