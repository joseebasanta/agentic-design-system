import type { AnchorHTMLAttributes } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { AdsProvider, Icon, StepIndicator, StepIndicatorItem, StepIndicatorSidebar, StepperDots } from '@joseebasanta/agentic-design-system'
import {
  getStepIndicatorIssues, getStepIndicatorItemIssues, getStepIndicatorSidebarIssues, getStepperDotsIssues, stepIndicatorOrientations,
} from './StepIndicator.contract'
import { stepIndicatorDefaults } from './StepIndicator.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { OnboardingHeader } from './examples'
import './StepIndicator.stories.css'

const defaultTables = argTableFromDefaults(stepIndicatorDefaults)

const meta = {
  title: 'Components/StepIndicator/StepIndicator',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-stepindicator',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'actions'],
  component: StepIndicator,
  parameters: { layout: 'padded' },
  args: {
    step: 2,
    orientation: stepIndicatorDefaults.orientation,
    'aria-label': stepIndicatorDefaults['aria-label'],
    completedLabel: stepIndicatorDefaults.completedLabel,
  },
  argTypes: {
    step: { control: { type: 'number', min: 1, max: 5 } },
    orientation: { control: 'inline-radio', options: stepIndicatorOrientations, table: defaultTables.orientation },
    'aria-label': { control: 'text', table: defaultTables['aria-label'] },
    completedLabel: { control: 'text', table: defaultTables.completedLabel },
    children: { control: false }, ref: { control: false },
  },
} satisfies Meta<typeof StepIndicator>
export default meta
type Story = StoryObj<typeof meta>

const gallery = { layout: 'padded', controls: { disable: true } }
const names = ['Personal', 'Role', 'Position', 'Password', 'Summary']
const items = (count: number) => names.slice(0, count).map((name) => <StepIndicatorItem key={name}>{name}</StepIndicatorItem>)

/** Change `step` from 1 to 5. With 5, one more than the last step, everything is done. */
export const Playground: Story = {
  tags: ['!manifest'],
  render: (args) => <StepIndicator {...args}>{items(4)}</StepIndicator>,
}

const left = fn()

/**
 * Put it at the top when every step is a page. Completed steps are links, so people can go back and
 * change an answer. Copy `examples/OnboardingHeader.tsx`: it is an example, not a package export.
 */
export const InHeader: Story = {
  name: 'Show where people are in a sign-up',
  parameters: { ...gallery, docs: { story: { inline: true } } },
  render: () => (
    <div className="step-story-surface">
      <OnboardingHeader step={2} onLeave={left} logo={<span className="step-story-logo"><Icon name="sparkling-2-fill" size={20} /></span>}
        steps={[{ name: 'Personal', href: '#sign-up-personal' }, { name: 'Role', href: '#sign-up-role' }, { name: 'Position', href: '#sign-up-position' }]} />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const list = canvas.getByRole('list', { name: 'Sign up' })
    await expect(list.children).toHaveLength(3)
    await expect(canvas.getAllByRole('link')).toHaveLength(1)
    await expect(canvas.getByRole('link', { name: '1 Personal completed' })).toHaveAttribute('href', '#sign-up-personal')
    const current = list.querySelectorAll('[aria-current="step"]')
    await expect(current).toHaveLength(1)
    await expect(current[0]).toHaveTextContent('2Role')
    await userEvent.tab()
    await expect(canvas.getByRole('link')).toHaveFocus()
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

const box = (element: Element) => element.getBoundingClientRect()

export const Matrix: Story = {
  name: 'Figma Matrix · quantity and orientation',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => (
    <div className="step-story-stack">
      {[5, 4, 3].map((count) => <StepIndicator key={count} step={2} aria-label={`${count} steps`}>{items(count)}</StepIndicator>)}
      <div className="step-story-columns">
        {[5, 4, 3].map((count) => (
          <StepIndicator key={count} className="step-story-vertical" orientation="vertical" step={2} aria-label={`${count} steps, vertical`}>{items(count)}</StepIndicator>
        ))}
      </div>
      <StepIndicator step={1} aria-label="First step">{items(3)}</StepIndicator>
      <StepIndicator step={4} aria-label="All done">{items(3)}</StepIndicator>
      <StepIndicator step={3} aria-label="Exceptions">
        <StepIndicatorItem>Personal</StepIndicatorItem>
        <StepIndicatorItem completed={false}>Skipped</StepIndicatorItem>
        <StepIndicatorItem completed>Current</StepIndicatorItem>
        <StepIndicatorItem completed>Done before</StepIndicatorItem>
      </StepIndicator>
    </div>
  ),
  play: async ({ canvas }) => {
    // Figma: 20 px high, a 20 px circle, 8 px to the name, and 16 px around a 20 px arrow.
    for (const [count, width] of [[5, 614], [4, 471], [3, 327]] as const) {
      const list = canvas.getByRole('list', { name: `${count} steps` })
      await expect(box(list).height).toBe(20)
      const [first, second] = Array.from(list.children)
      const label = box(first!.querySelector('.ads-step-indicator-item__label')!)
      const arrow = box(first!.querySelector('.ads-step-indicator__arrow')!)
      await expect(label.left - box(first!.querySelector('.ads-step-indicator-item__circle')!).right).toBe(8)
      await expect([arrow.left - label.right, arrow.width, box(second!).left - arrow.right].map(Math.round)).toEqual([16, 20, 16])
      await expect(Math.abs(box(list.lastElementChild!).right - box(list).left - width)).toBeLessThanOrEqual(6)
      // Figma: rows of 36 px, 8 px apart.
      const vertical = canvas.getByRole('list', { name: `${count} steps, vertical` })
      await expect([box(vertical).width, box(vertical).height]).toEqual([232, count * 44 - 8])
    }
    const states = (name: string) => Array.from(canvas.getByRole('list', { name }).querySelectorAll('.ads-step-indicator-item'),
      (item) => (item.getAttribute('aria-current') ? 'current' : item.textContent!.includes('completed') ? 'completed' : 'waiting'))
    await expect(states('First step')).toEqual(['current', 'waiting', 'waiting'])
    await expect(states('All done')).toEqual(['completed', 'completed', 'completed'])
    await expect(states('Exceptions')).toEqual(['completed', 'waiting', 'current', 'completed'])
  },
}

export const Themes: Story = {
  name: 'Use readable colors in every theme',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="step-story-themes">{([['light', 'blue', 'gray'], ['dark', 'blue', 'gray'], ['light', 'purple', 'slate'], ['light', 'orange', 'gray'], ['dark', 'orange', 'gray'], ['dark', 'sky', 'slate']] as const).map(([mode, brand, neutral]) =>
    <div key={mode + brand} className="step-story-theme" data-color-scope="" data-color-mode={mode} data-color-brand={brand} data-color-neutral={neutral}>
      <StepIndicator step={2} aria-label={`${mode} ${brand}`}>
        <StepIndicatorItem>One</StepIndicatorItem><StepIndicatorItem>Two</StepIndicatorItem><StepIndicatorItem>Three</StepIndicatorItem>
      </StepIndicator>
      <StepIndicatorSidebar title={`${mode} ${brand}`} step={2}>{items(3)}</StepIndicatorSidebar>
      <StepperDots step={2} stepCount={3} />
    </div>)}</div>,
}

function RouterLink({ children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return <a {...props} data-router="">{children}</a>
}

/** Nothing is cut off, arrows point the other way in right-to-left text, and grouped steps count one by one. */
export const Narrow: Story = {
  name: 'Wrap, mirror and use the app router',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => (
    <AdsProvider linkComponent={RouterLink}>
      <div className="step-story-stack">
        <div style={{ inlineSize: 240 }}>
          <StepIndicator step={2} aria-label="Narrow">
            <StepIndicatorItem href="#narrow">Personal</StepIndicatorItem>
            <><StepIndicatorItem>Identification with a passport or driving license</StepIndicatorItem>{false}<StepIndicatorItem>Position</StepIndicatorItem></>
          </StepIndicator>
        </div>
        <div style={{ inlineSize: 180 }}>
          <StepIndicator orientation="vertical" step={2} aria-label="Narrow rows">
            <StepIndicatorItem href="#rows">Personal</StepIndicatorItem>
            <StepIndicatorItem>Identification with a passport</StepIndicatorItem>
          </StepIndicator>
        </div>
        <div dir="rtl" style={{ inlineSize: 400 }}>
          <StepIndicator step={2} aria-label="Right to left">{items(3)}</StepIndicator>
          <StepIndicator orientation="vertical" step={1} aria-label="Right to left rows" style={{ marginBlockStart: 16 }}>{items(2)}</StepIndicator>
        </div>
      </div>
    </AdsProvider>
  ),
  play: async ({ canvas }) => {
    const narrow = canvas.getByRole('list', { name: 'Narrow' })
    await expect(narrow.children).toHaveLength(3)
    await expect(narrow.scrollWidth).toBeLessThanOrEqual(240)
    await expect(canvas.getByRole('list', { name: 'Narrow rows' }).scrollWidth).toBeLessThanOrEqual(180)
    for (const link of canvas.getAllByRole('link')) {
      await expect(link).toHaveAttribute('data-router')
      // WCAG 2.2 target size.
      await expect(box(link).height).toBeGreaterThanOrEqual(24)
    }
    for (const name of ['Right to left', 'Right to left rows']) {
      await expect(getComputedStyle(canvas.getByRole('list', { name }).querySelector('.ads-icon')!).transform).toBe('matrix(-1, 0, 0, 1, 0, 0)')
    }
  },
}

export const UsageProblems: Story = {
  name: 'Report usage problems',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <StepIndicator step={1} aria-label="Fine">{items(2)}</StepIndicator>,
  play: async () => {
    await expect(getStepIndicatorIssues({ step: 1 }, 2)).toEqual([])
    await expect(getStepIndicatorIssues({ step: 3 }, 2)).toEqual([])
    await expect(getStepIndicatorIssues({ step: 0 }, 2)[0]).toContain('from 1 to 2')
    await expect(getStepIndicatorIssues({ step: 4 }, 2)[0]).toContain('3 when every step is done')
    await expect(getStepIndicatorIssues({ step: 1 }, 1)[0]).toContain('two or more')
    await expect(getStepIndicatorIssues({ step: 1, orientation: 'row' }, 2)[0]).toContain('orientation="row"')
    await expect(getStepIndicatorItemIssues({ children: 'Role' }, true)).toEqual([])
    await expect(getStepIndicatorItemIssues({ children: ' ', href: '#' }, false)).toHaveLength(3)
    await expect(getStepIndicatorSidebarIssues({ title: 'Send money' })).toEqual([])
    await expect(getStepIndicatorSidebarIssues({})).toHaveLength(1)
    await expect(getStepperDotsIssues({ step: 1, stepCount: 3 })).toEqual([])
    await expect(getStepperDotsIssues({ step: 4, stepCount: 3 })[0]).toContain('from 1 to 3')
    await expect(getStepperDotsIssues({ step: 1, stepCount: 1, size: 'large' })).toHaveLength(2)
  },
}
