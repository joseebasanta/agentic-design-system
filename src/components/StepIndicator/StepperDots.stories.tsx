import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { StepperDots } from '@joseebasanta/agentic-design-system'
import { stepperDotsSizes } from './StepIndicator.contract'
import { stepperDotsDefaults } from './StepIndicator.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { WhatsNew } from './examples'
import './StepIndicator.stories.css'

const defaultTables = argTableFromDefaults(stepperDotsDefaults)

const meta = {
  title: 'Components/StepIndicator/StepperDots',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-stepperdots',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'actions'],
  component: StepperDots,
  parameters: { layout: 'padded' },
  args: { step: 1, stepCount: 3, size: stepperDotsDefaults.size },
  argTypes: {
    step: { control: { type: 'number', min: 1 } },
    stepCount: { control: { type: 'number', min: 2 } },
    size: { control: 'inline-radio', options: stepperDotsSizes, table: defaultTables.size },
    'aria-label': { control: 'text' },
    ref: { control: false },
  },
} satisfies Meta<typeof StepperDots>
export default meta
type Story = StoryObj<typeof meta>

/** Change `step` and `stepCount`. */
export const Playground: Story = { tags: ['!manifest'] }

const done = fn()

/**
 * In a small card, next to the buttons that move. The dots cannot be pressed.
 * Copy `examples/WhatsNew.tsx`: it is an example, not a package export.
 */
export const Card: Story = {
  name: 'Tell what is new, in a card',
  parameters: { controls: { disable: true } },
  render: () => <WhatsNew onDone={done} messages={[
    { title: 'Shared folders', text: 'Put files in one place for the whole team, and choose who can edit them.' },
    { title: 'Faster search', text: 'Find a file by its name, its text or the person who made it.' },
    { title: 'Weekly summary', text: 'Get an email every Monday with what your team did.' },
  ]} />,
  play: async ({ canvas, userEvent }) => {
    done.mockClear()
    await expect(canvas.getByRole('img', { name: 'Step 1 of 3' })).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Next' }))
    await expect(canvas.getByRole('img', { name: 'Step 3 of 3' })).toBeVisible()
    await expect(done).not.toHaveBeenCalled()
    await userEvent.click(canvas.getByRole('button', { name: 'Done' }))
    await expect(done).toHaveBeenCalledOnce()
    await userEvent.click(canvas.getByRole('button', { name: 'Back' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Back' }))
    await expect(canvas.getByRole('img', { name: 'Step 1 of 3' })).toBeVisible()
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

export const Matrix: Story = {
  name: 'Figma Matrix · state and size',
  tags: ['test-only', '!manifest'],
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="step-story-dots">
      {stepperDotsSizes.flatMap((size) => [1, 2, 3].map((step) => <StepperDots key={size + step} size={size} step={step} stepCount={3} aria-label={`${size} ${step}`} />))}
    </div>
  ),
  play: async ({ canvas }) => {
    for (const [size, width, height] of [['small', 44, 8], ['x-small', 24, 4]] as const) {
      for (const step of [1, 2, 3]) {
        const dots = canvas.getByRole('img', { name: `${size} ${step}` })
        await expect([dots.getBoundingClientRect().width, dots.getBoundingClientRect().height]).toEqual([width, height])
        await expect(Array.from(dots.children).findIndex((dot) => dot.classList.contains('ads-stepper-dots__dot--current'))).toBe(step - 1)
      }
    }
  },
}
