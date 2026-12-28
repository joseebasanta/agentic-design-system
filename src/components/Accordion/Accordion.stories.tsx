import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect, fn, waitFor } from 'storybook/test'
import { Accordion, AccordionItem, Button, Icon, LinkButton } from '@joseebasanta/agentic-design-system'
import type { AccordionItemProps, AccordionProps } from '@joseebasanta/agentic-design-system'
import { accordionDefaults } from './Accordion.defaults'
import { accordionHeadingLevels, accordionTogglePositions, getAccordionIssues, getAccordionItemIssues } from './Accordion.contract'
import { argTableFromDefaults } from '../../storybook/argTable'
import { contrastRatio } from '../../storybook/contrast'
import { AccountGroups, DeliveryForm, HelpQuestions } from './examples'
import './Accordion.stories.css'

const defaultTables = argTableFromDefaults(accordionDefaults)

const meta = {
  title: 'Components/Accordion/Accordion',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-accordion',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'layout'],
  component: Accordion,
  parameters: { layout: 'padded' },
  args: {
    headingLevel: accordionDefaults.headingLevel,
    togglePosition: accordionDefaults.togglePosition,
    singleOpen: accordionDefaults.singleOpen,
    children: [
      <AccordionItem key="track" title="How can I track my order?">We email you a tracking link when your order ships.</AccordionItem>,
      <AccordionItem key="password" title="How do I reset my password?">Select "Forgot password?" on the sign-in page.</AccordionItem>,
    ],
  },
  argTypes: {
    children: { control: false },
    headingLevel: { control: 'select', options: accordionHeadingLevels, table: defaultTables.headingLevel },
    togglePosition: { control: 'inline-radio', options: accordionTogglePositions, table: defaultTables.togglePosition },
    singleOpen: { control: 'boolean', table: defaultTables.singleOpen },
  },
} satisfies Meta<typeof Accordion>
export default meta
type Story = StoryObj<typeof meta>

const gallery = { layout: 'padded', controls: { disable: true } }
/** Stories that render their own accordions do not use the args. */
type GalleryStory = StoryObj

/** Try the group props. By default the plus is on the right and several sections can be open. */
export const Playground: Story = {
  tags: ['!manifest'],
  render: (args) => <div className="accordion-story-column"><Accordion {...args} /></div>,
}

/**
 * Answer common questions. Write each title as the question people ask, and start the first one
 * open. Copy `examples/HelpQuestions.tsx`: it is an example, not a package export.
 */
export const AnswerQuestions: GalleryStory = {
  name: 'Answer common questions',
  parameters: gallery,
  render: () => <HelpQuestions questions={[
    { icon: 'bank-card-line', question: 'What payment methods are accepted?', answer: 'Visa, Mastercard, American Express, PayPal and Apple Pay.' },
    { icon: 'account-circle-line', question: 'How do I update my account information?', answer: 'Open Settings, then Account. Changes are saved as you make them.' },
    { icon: 'map-pin-time-line', question: 'How can I track my order?', answer: 'We email you a tracking link when your order ships.' },
    { icon: 'lock-line', question: 'How do I reset my password?', answer: 'Select "Forgot password?" on the sign-in page. The link we email you works for one hour.' },
  ]} />,
}

/**
 * Open a section from code when something inside needs attention, such as a field with an error.
 * Press Continue with the fields empty to see it. Copy `examples/DeliveryForm.tsx`: it is an
 * example, not a package export.
 */
export const OpenTheError: GalleryStory = {
  name: 'Open the section with the error',
  parameters: gallery,
  render: () => <DeliveryForm onSubmit={fn()} />,
}

/**
 * Put the plus at the start when the row is wide or the content is a table or details. It stays
 * next to the title, so nobody has to look across the page. Copy `examples/AccountGroups.tsx`: it
 * is an example, not a package export.
 */
export const WideDetails: GalleryStory = {
  name: 'Show details in a wide row',
  parameters: gallery,
  render: () => <AccountGroups groups={[
    { name: 'Corporate accounts', count: 156, details: [{ label: 'Account manager', value: 'Ana Ruiz' }, { label: 'Contract value', value: '$1,200,000' }, { label: 'Start date', value: '3 Mar 2024' }] },
    { name: 'Individual accounts', count: 1243, details: [{ label: 'Account manager', value: 'James Brown' }, { label: 'Contract value', value: '$250,000' }, { label: 'Start date', value: '15 Jan 2024' }] },
  ]} />,
}

/**
 * Set `singleOpen` when people need only one section, such as the steps for their own device.
 * Leave it off when they may compare sections, because closing one moves the page under them.
 */
export const OneAtATime: GalleryStory = {
  name: 'Keep only one open',
  parameters: gallery,
  render: () => <div className="accordion-story-column">
    <Accordion singleOpen>
      <AccordionItem title="On your phone" defaultOpen>
        <ol className="accordion-story-steps">
          <li>Download the app.</li>
          <li>Open it and tap Sign up.</li>
          <li>Choose a plan.</li>
        </ol>
      </AccordionItem>
      <AccordionItem title="In a web browser">
        <ol className="accordion-story-steps">
          <li>Go to the sign-up page.</li>
          <li>Enter your work email.</li>
        </ol>
      </AccordionItem>
      <AccordionItem title="On a TV">Scan the code on the screen with your phone.</AccordionItem>
    </Accordion>
  </div>,
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

/** Headings, names, keyboard use, and closed content kept away from everyone. */
export const Behavior: GalleryStory = {
  name: 'Keyboard, headings and closed content',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="accordion-story-column">
    <Accordion headingLevel={2} className="custom" data-testid="group">
      <AccordionItem title="Shipping" id="shipping" className="custom-item">Ships in two days. <LinkButton href="#rates">See rates</LinkButton></AccordionItem>
      <AccordionItem title="Returns">Free for 30 days.</AccordionItem>
    </Accordion>
  </div>,
  play: async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvas.getByTestId('group')).toHaveClass('ads-accordion', 'custom')
    await expect(canvasElement.querySelector('#shipping')).toHaveClass('ads-accordion-item', 'custom-item')
    await expect(canvas.getAllByRole('heading', { level: 2 })).toHaveLength(2)
    const shipping = canvas.getByRole('button', { name: 'Shipping' })
    const returns = canvas.getByRole('button', { name: 'Returns' })
    const content = canvas.getByText(/Ships in two days/)
    await expect(shipping).toHaveAttribute('type', 'button')
    await expect(shipping).toHaveAttribute('aria-expanded', 'false')
    await expect(document.getElementById(shipping.getAttribute('aria-controls')!)).toContainElement(content)
    await expect(content).not.toBeVisible()

    // Closed content is skipped by Tab.
    await userEvent.tab()
    await expect(shipping).toHaveFocus()
    const ring = getComputedStyle(shipping, '::after')
    await expect([ring.outlineStyle, ring.outlineWidth, ring.outlineOffset]).toEqual(['solid', '2px', '2px'])
    await userEvent.tab()
    await expect(returns).toHaveFocus()

    // Enter opens, Tab goes into the content, and several can be open.
    await userEvent.keyboard('{Enter}')
    await userEvent.tab({ shift: true })
    await userEvent.keyboard(' ')
    await expect(shipping).toHaveAttribute('aria-expanded', 'true')
    await expect(returns).toHaveAttribute('aria-expanded', 'true')
    await expect(content).toBeVisible()
    await userEvent.tab()
    await expect(canvas.getByRole('link', { name: 'See rates' })).toHaveFocus()

    await userEvent.click(shipping)
    await waitFor(() => expect(content).not.toBeVisible())
    await expect(returns).toHaveAttribute('aria-expanded', 'true')
  },
}

/** singleOpen closes the others, and the open one can still be closed. */
export const SingleOpenBehavior: GalleryStory = {
  name: 'Close the others',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: OneAtATime.render,
  play: async ({ canvas, userEvent }) => {
    const buttons = canvas.getAllByRole('button')
    const open = () => buttons.map((button) => button.getAttribute('aria-expanded') === 'true')
    await expect(open()).toEqual([true, false, false])
    await userEvent.click(buttons[1])
    await expect(open()).toEqual([false, true, false])
    await userEvent.click(buttons[1])
    await expect(open()).toEqual([false, false, false])
    await userEvent.click(buttons[0])
    await expect(open()).toEqual([true, false, false])
    await userEvent.click(buttons[2])
    await expect(open()).toEqual([false, false, true])
  },
}

const onSubmit = fn()

/** The form example opens closed sections with errors, moves focus in, and keeps typed values. */
export const ErrorFocus: GalleryStory = {
  name: 'Move focus into a section that was closed',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <DeliveryForm onSubmit={onSubmit} />,
  play: async ({ canvas, userEvent }) => {
    onSubmit.mockClear()
    const address = canvas.getByRole('button', { name: 'Delivery address' })
    await userEvent.type(canvas.getByLabelText(/Full name/), 'Ana Ruiz')
    await userEvent.click(canvas.getByRole('button', { name: 'Contact' }))
    await expect(address).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(canvas.getByRole('button', { name: 'Continue' }))
    await expect(address).toHaveAttribute('aria-expanded', 'true')
    const field = canvas.getByLabelText(/Street and number/)
    await expect(field).toHaveFocus()
    await userEvent.type(field, 'Main Street 1')
    await userEvent.click(canvas.getByRole('button', { name: 'Continue' }))
    await expect(onSubmit).toHaveBeenCalledWith({ name: 'Ana Ruiz', address: 'Main Street 1' })
  },
}

const onOpenChange = fn()

function ControlledItems() {
  const [open, setOpen] = useState(false)
  return <div className="accordion-story-column">
    <Accordion>
      <AccordionItem title="Follows state" open={open} onOpenChange={(next) => { onOpenChange(next); setOpen(next) }}>Open.</AccordionItem>
      <AccordionItem title="Refuses" open={false} onOpenChange={onOpenChange}>Never open.</AccordionItem>
    </Accordion>
    <Button size="small" onClick={() => setOpen(true)}>Open from outside</Button>
  </div>
}

/** With `open`, only the app's state changes the section. */
export const Controlled: GalleryStory = {
  name: 'Control the open state',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <ControlledItems />,
  play: async ({ canvas, userEvent }) => {
    onOpenChange.mockClear()
    const follows = canvas.getByRole('button', { name: 'Follows state' })
    const refuses = canvas.getByRole('button', { name: 'Refuses' })
    await userEvent.click(canvas.getByRole('button', { name: 'Open from outside' }))
    await expect(follows).toHaveAttribute('aria-expanded', 'true')
    await expect(onOpenChange).not.toHaveBeenCalled()
    await userEvent.click(follows)
    await expect(follows).toHaveAttribute('aria-expanded', 'false')
    await expect(onOpenChange).toHaveBeenLastCalledWith(false)
    await userEvent.click(refuses)
    await expect(onOpenChange).toHaveBeenLastCalledWith(true)
    await expect(refuses).toHaveAttribute('aria-expanded', 'false')
  },
}

/** An open item inside a closed one stays hidden, and long titles wrap beside the icons. */
export const NestedAndLong: GalleryStory = {
  name: 'Nested accordions and long titles',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="accordion-story-narrow">
    <Accordion>
      <AccordionItem title="Billing">
        <Accordion headingLevel={4} singleOpen togglePosition="start">
          <AccordionItem title="Invoices" defaultOpen>Sent on the first day of each month.</AccordionItem>
        </Accordion>
      </AccordionItem>
      <AccordionItem title="What happens to my files when I cancel the plan before the end of the billing period?" leadingIcon={<Icon name="question-line" size={16} />} defaultOpen>
        https://example.com/a-very-long-address-that-does-not-have-any-space-to-break-the-line-at
      </AccordionItem>
    </Accordion>
  </div>,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const invoices = canvas.getByText(/first day of each month/)
    await expect(invoices).not.toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Billing' }))
    await expect(invoices).toBeVisible()
    await expect(canvas.getByRole('heading', { name: 'Invoices', level: 4 })).toBeVisible()
    const box = canvasElement.querySelector('.accordion-story-narrow')!
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth)
    const long = canvas.getByRole('button', { name: /What happens to my files/ })
    const glyph = long.querySelector('.ads-accordion-item__leading .ads-icon')!.getBoundingClientRect()
    await expect([glyph.width, glyph.height]).toEqual([20, 20])
  },
}

const states = [
  { name: 'Default' },
  { name: 'Hover', className: 'accordion-story-hover' },
  { name: 'Focus-visible', className: 'accordion-story-focus' },
  { name: 'Active', defaultOpen: true },
] as const

const pseudo = { hover: '.accordion-story-hover', focusVisible: '.accordion-story-focus .ads-accordion-item__trigger' }
const figmaText = 'Insert the accordion description here. It would look better as two lines of text.'

/** All six Figma variants, the version without an icon, and the focus state Figma does not have. */
export const StateMatrix: GalleryStory = {
  name: 'Figma Matrix · states and flip icon',
  tags: ['test-only', '!manifest'],
  parameters: { ...gallery, pseudo },
  render: () => <div className="accordion-story-matrix">
    {([['Flip Icon Off', 'end', <Icon key="icon" name="question-line" />], ['Left Icon Off', 'end', undefined], ['Flip Icon On', 'start', undefined]] as const).map(([name, position, icon]) =>
      <Accordion key={name} togglePosition={position} aria-label={name} role="group">
        {states.map(({ name: state, ...props }) => <AccordionItem key={state} {...props} title="Insert your accordion title here" leadingIcon={icon}>{figmaText}</AccordionItem>)}
      </Accordion>)}
  </div>,
  play: async ({ canvasElement }) => {
    const items = [...canvasElement.querySelectorAll<HTMLElement>('.ads-accordion-item')]
    await expect(items).toHaveLength(12)
    for (const [index, item] of items.entries()) {
      const open = index % 4 === 3
      const rect = item.getBoundingClientRect()
      // Figma: 440 px wide, 48 px closed, 94 px open with two lines.
      await expect([rect.width, rect.height]).toEqual([440, open ? 94 : 48])
      const left = (selector: string) => item.querySelector(selector)!.getBoundingClientRect().left - rect.left
      const start = index >= 4 && index < 8 ? 14 : 44
      await expect(left('.ads-accordion-item__title')).toBe(start)
      await expect(left('.ads-accordion-item__toggle')).toBe(index < 8 ? 406 : 14)
      for (const glyph of item.querySelectorAll('.ads-icon')) {
        const box = glyph.getBoundingClientRect()
        await expect([box.top - rect.top, box.width, box.height]).toEqual([14, 20, 20])
      }
      const content = item.querySelector<HTMLElement>('.ads-accordion-item__content')!
      const style = getComputedStyle(content)
      await expect([parseFloat(style.paddingLeft) + 1, parseFloat(style.paddingRight) + 1]).toEqual([start, index < 8 ? 44 : 14])
      if (open) await expect(content.getBoundingClientRect().top + parseFloat(style.paddingTop) - rect.top).toBe(40)
    }
  },
}

/** Text keeps 4.5:1 and icons 3:1 in both modes and neutrals, closed and open. */
export const ThemeSurfaces: GalleryStory = {
  name: 'Use readable text and icons in every theme',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="accordion-story-themes">{(['gray', 'slate'] as const).flatMap((neutral) =>
    (['light', 'dark'] as const).map((mode) => <div key={`${mode}-${neutral}`} className="accordion-story-theme"
      data-color-scope="" data-color-mode={mode} data-color-brand="blue" data-color-neutral={neutral}>
      <h3>{mode} / {neutral}</h3>
      <Accordion headingLevel={4}>
        <AccordionItem title="How can I track my order?" leadingIcon={<Icon name="map-pin-time-line" />}>We email you a link.</AccordionItem>
        <AccordionItem title="What payment methods are accepted?" leadingIcon={<Icon name="bank-card-line" />} defaultOpen>Visa, Mastercard and PayPal.</AccordionItem>
      </Accordion>
    </div>))}</div>,
  play: async ({ canvasElement }) => {
    const items = [...canvasElement.querySelectorAll<HTMLElement>('.ads-accordion-item')]
    await expect(items).toHaveLength(8)
    for (const item of items) {
      const fill = getComputedStyle(item).backgroundColor
      const theme = item.closest('.accordion-story-theme')!.querySelector('h3')!.textContent
      for (const [part, minimum] of [['title', 4.5], ['content', 4.5], ['leading', 3], ['toggle', 3]] as const) {
        const ink = getComputedStyle(item.querySelector(`.ads-accordion-item__${part}`)!).color
        await expect(contrastRatio(ink, fill), `${theme}: ${part}`).toBeGreaterThanOrEqual(minimum)
      }
    }
  },
}

/** Development warnings for JavaScript callers and values that come from data. */
export const ContractWarnings: GalleryStory = {
  name: 'Catch unsupported usage during development',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => {
    // What an untyped caller might pass.
    const untyped = { headingLevel: 9, togglePosition: 'left' } as unknown as Partial<AccordionProps>
    return <Accordion {...untyped}><AccordionItem title="Shipping" leadingIcon={<Icon name="truck-line" />}>Two days.</AccordionItem></Accordion>
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('heading', { name: 'Shipping', level: 3 })).toBeVisible()
    await expect(canvasElement.querySelector('.ads-accordion-item')).toHaveClass('ads-accordion-item--toggle-end', 'ads-accordion-item--with-icon')

    await expect(getAccordionIssues({})).toEqual([])
    await expect(getAccordionIssues({ headingLevel: 2, togglePosition: 'start' }, 3)).toEqual([])
    await expect(getAccordionIssues({ singleOpen: true }, 1)).toEqual([])
    await expect(getAccordionIssues({ singleOpen: true }, 2)).toHaveLength(1)
    await expect(getAccordionIssues({ headingLevel: 1 })).toHaveLength(1)
    await expect(getAccordionIssues({ togglePosition: 'right' })).toHaveLength(1)

    const good = { title: 'Shipping', children: 'Two days.' }
    await expect(getAccordionItemIssues(good)).toEqual([])
    await expect(getAccordionItemIssues({ ...good, open: true, onOpenChange })).toEqual([])
    for (const [bad, group] of [
      [{ title: undefined }],
      [{ title: ' ' }],
      [{ children: null }],
      [{ open: true }],
      [{ open: true, onOpenChange, defaultOpen: true }],
      [{ open: true, onOpenChange }, { singleOpen: true }],
      [{ leadingIcon: <Icon name="truck-line" /> }, { togglePosition: 'start' }],
    ] as const) await expect(getAccordionItemIssues({ ...good, ...bad } as Partial<AccordionItemProps>, group)).toHaveLength(1)
  },
}
