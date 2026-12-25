import { StrictMode, useEffect } from 'react'
import type { ReactNode } from 'react'
import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect, fireEvent, fn, screen, waitFor, within } from 'storybook/test'
import { Button, LinkButton, Toaster, notify, toast } from '@joseebasanta/agentic-design-system'
import type { ToasterProps } from '@joseebasanta/agentic-design-system'
import { toasterDefaults } from './Toaster.defaults'
import { getMessageIssues, getToasterIssues } from './Toaster.contract'
import { argTableFromDefaults } from '../../storybook/argTable'
import { ArchiveProject, ResearchRun, SaveSettings } from './examples'
import './Toaster.stories.css'

const defaultTables = argTableFromDefaults(toasterDefaults)

const meta = {
  title: 'Components/Toaster',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'feedback'],
  component: Toaster,
  // Each preview gets its own frame: messages belong to the window, not to a box on the page.
  parameters: { layout: 'padded', docs: { story: { inline: false, height: '320px' } } },
  args: {
    label: toasterDefaults.label,
    dismissLabel: toasterDefaults.dismissLabel,
    notificationPosition: toasterDefaults.notificationPosition,
  },
  argTypes: {
    label: { control: 'text', table: defaultTables.label },
    dismissLabel: { control: 'text', table: defaultTables.dismissLabel },
    notificationPosition: { control: 'select', options: ['bottom-end', 'bottom-start', 'top-end', 'top-start'], table: defaultTables.notificationPosition },
  },
} satisfies Meta<ToasterProps>
export default meta
type Story = StoryObj<ToasterProps>
type Context = StoryContext<ToasterProps>

const gallery = { controls: { disable: true } }
const messages = () => [...document.querySelectorAll<HTMLElement>('.ads-toaster__message:not([inert])')]
const messageWith = (text: string) => screen.getByText(text).closest<HTMLElement>('.ads-toaster__message')!
/** Messages fade in, so wait until this one can be seen. */
const seen = (find: () => HTMLElement) => waitFor(() => expect(find()).toBeVisible(), { timeout: 3000 })
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Send each kind of message and change the corner. */
export const Playground: Story = {
  tags: ['!manifest'],
  render: (args) => <>
    <div className="toaster-story-actions">
      <Button onClick={() => toast('Changes saved.', { status: 'success' })}>Show a toast</Button>
      <Button appearance="neutral" visualStyle="stroke" onClick={() => toast('Could not save. Check your connection.', { status: 'error' })}>Show an error</Button>
      <Button appearance="neutral" visualStyle="stroke" onClick={() => notify('Payment received', {
        status: 'success',
        description: 'Your payment went through. Premium services are unlocked.',
        actions: <LinkButton href="#transaction">See transaction</LinkButton>,
      })}>Show a notification</Button>
    </div>
    <Toaster {...args} />
  </>,
}

/**
 * Use `toast()` to confirm what the person just did. It leaves on its own after 5 seconds, so never
 * put something there that people must read. Copy `examples/SaveSettings.tsx`: it is an example, not
 * a package export.
 */
export const ConfirmAction: Story = {
  name: 'Toast · Confirm an action',
  parameters: gallery,
  render: () => <><SaveSettings /><Toaster /></>,
  play: async ({ canvas, userEvent }: Context) => {
    const region = canvas.getByRole('region', { name: 'Notifications' })
    await expect(region).toHaveAttribute('aria-live', 'polite')
    const save = canvas.getByRole('button', { name: 'Save changes' })
    await userEvent.click(save)
    await seen(() => within(region).getByText('Changes saved.'))
    await expect(within(region).getByRole('img', { name: 'Success' })).toBeVisible()
    await expect(save).toHaveFocus()
    // The same id replaces the message instead of adding one.
    await userEvent.click(save)
    await expect(messages()).toHaveLength(1)
  },
}

/**
 * Let people undo instead of asking "Are you sure?" first. A toast with `actions` stays until it is
 * closed, so there is time to undo. Copy `examples/ArchiveProject.tsx`: it is an example, not a
 * package export.
 */
export const OfferUndo: Story = {
  name: 'Toast · Offer undo',
  parameters: gallery,
  render: () => <><ArchiveProject /><Toaster /></>,
  play: async ({ canvas, userEvent }: Context) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Archive Website redesign' }))
    await expect(canvas.queryByRole('button', { name: 'Archive Website redesign' })).toBeNull()
    await userEvent.click(canvas.getByRole('button', { name: 'Undo' }))
    await expect(canvas.getByRole('button', { name: 'Archive Website redesign' })).toBeVisible()
    await waitFor(() => expect(canvas.queryByText('Website redesign archived.')).toBeNull())
  },
}

/**
 * Use `notify()` for news the person did not just ask for: an agent finished, a payment arrived. It
 * has room for a title, a description and a link. Copy `examples/ResearchRun.tsx`: it is an example,
 * not a package export.
 */
export const ReportNews: Story = {
  name: 'Notification · Report background work',
  parameters: gallery,
  render: () => <><ResearchRun /><Toaster /></>,
  play: async ({ canvas, userEvent }: Context) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Start research' }))
    await seen(() => canvas.getByText('Your research is ready'))
    await expect(canvas.getByRole('link', { name: 'Open report' })).toHaveAttribute('href', '#report')
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

/** Sends messages once, when the story mounts. */
function Send({ messages: send }: { messages: () => void }) {
  useEffect(() => send(), [send])
  return null
}

function Screen({ size, children }: { size: 'wide' | 'narrow'; children: ReactNode }) {
  return <div className={`toaster-story-screen toaster-story-screen--${size}`}>{children}</div>
}

const sendFigmaMessages = () => {
  const stay = { duration: Infinity }
  toast('Saved changes.', { status: 'success', ...stay })
  toast('Saving changes is risky.', { status: 'warning', ...stay })
  toast('Couldn’t save the recent changes.', { status: 'error', ...stay })
  notify('Payment received', {
    status: 'success',
    description: 'Your payment has been successfully received. You have unlocked premium services now.',
    actions: <LinkButton href="#transaction">See transaction</LinkButton>,
  })
  notify('Database connection failure', {
    status: 'error',
    visualStyle: 'filled',
    description: 'We’re encountering issues with connecting to our system’s database at the moment.',
    actions: <LinkButton href="#status">Learn more</LinkButton>,
  })
}

export const FigmaPlacement: Story = {
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  name: 'Figma · Position and stack',
  render: (args) => <Screen size="wide"><Send messages={sendFigmaMessages} /><Toaster {...args} /></Screen>,
  play: async ({ canvasElement }: Context) => {
    await waitFor(() => expect(messages()).toHaveLength(5))
    await Promise.all(messages().flatMap((item) => item.getAnimations()).map((animation) => animation.finished))
    const screenBox = canvasElement.querySelector('.toaster-story-screen')!.getBoundingClientRect()
    const card = (text: string) => messageWith(text).querySelector('.ads-toaster__card')!.getBoundingClientRect()
    const near = (value: number, expected: number) => expect(Math.abs(value - expected)).toBeLessThanOrEqual(1)

    // Notification: 390 px wide, 32 px from both edges (the frame has a 1 px border).
    const newest = card('Database connection failure')
    await near(newest.width, 390)
    await near(screenBox.right - 1 - newest.right, 32)
    await near(screenBox.bottom - 1 - newest.bottom, 32)
    // Toast: centered, 40 px from the bottom, 36 px high, newest at the bottom, 14 px apart.
    const last = card('Couldn’t save the recent changes.')
    await near(last.left + last.width / 2, screenBox.left + screenBox.width / 2)
    await near(screenBox.bottom - 1 - last.bottom, 40)
    await near(last.height, 36)
    await near(last.top - card('Saving changes is risky.').bottom, 14)
  },
}

export const NarrowScreen: Story = {
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  name: 'Stack notifications above toasts on small screens',
  render: () => <Screen size="narrow"><Send messages={sendFigmaMessages} /><Toaster /></Screen>,
  play: async ({ canvasElement }: Context) => {
    await waitFor(() => expect(messages()).toHaveLength(5))
    await Promise.all(messages().flatMap((item) => item.getAnimations()).map((animation) => animation.finished))
    const screenBox = canvasElement.querySelector('.toaster-story-screen')!.getBoundingClientRect()
    const boxes = [...canvasElement.querySelectorAll('.ads-toaster__card')].map((item) => item.getBoundingClientRect())
    for (const [index, box] of boxes.entries()) {
      await expect(box.left).toBeGreaterThanOrEqual(screenBox.left + 16)
      await expect(box.right).toBeLessThanOrEqual(screenBox.right - 16)
      if (index) await expect(box.top).toBeGreaterThanOrEqual(boxes[index - 1].bottom)
    }
  },
}

const sendAllStyles = () => {
  const stay = { duration: Infinity }
  toast('Poor network connection', { status: 'warning', visualStyle: 'lighter', ...stay })
  toast('New: shared workspaces', { status: 'feature', visualStyle: 'light', ...stay })
  toast('Changes saved.', { status: 'success', ...stay })
  notify('App version 2.0 available', {
    status: 'feature',
    visualStyle: 'filled',
    description: 'Upgrade to Version 2.0 for improved performance to enhance your experience.',
    actions: <LinkButton href="#update">Update now</LinkButton>,
  })
  notify('Payment received', { status: 'success', visualStyle: 'lighter', description: 'Premium services are unlocked.', ...stay })
}

function ThemeScreen({ mode }: { mode: 'light' | 'dark' }) {
  return <div data-color-scope="" data-color-mode={mode} data-color-brand="blue" data-color-neutral="gray">
    <Screen size="wide"><Send messages={sendAllStyles} /><Toaster /></Screen>
  </div>
}

export const LightTheme: Story = {
  name: 'Use readable colors in light mode',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <ThemeScreen mode="light" />,
}

/** Tinted messages sit on a solid surface, because their dark tokens are translucent. */
export const DarkTheme: Story = {
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  name: 'Use readable colors in dark mode',
  render: () => <ThemeScreen mode="dark" />,
  play: async () => {
    await waitFor(() => expect(messages()).toHaveLength(5))
    const tinted = messageWith('Poor network connection').querySelector('.ads-toaster__card')!
    // A color with transparency computes to rgba(…) or color(… / alpha).
    await expect(getComputedStyle(tinted).backgroundColor).not.toMatch(/rgba|\//)
  },
}

export const Timing: Story = {
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  name: 'Leave on time, and wait while in use',
  render: () => <><Button onClick={fn()}>Elsewhere</Button><Toaster /></>,
  play: async ({ canvas, userEvent }: Context) => {
    // Short times keep the test fast; the contract warns about them in a product.
    toast('Timed', { duration: 300 })
    toast('Failed', { status: 'error' })
    toast('With action', { actions: <LinkButton onClick={fn()}>Undo</LinkButton> })
    await canvas.findByText('Timed')
    await waitFor(() => expect(canvas.queryByText('Timed')).toBeNull(), { timeout: 2000 })
    await expect(canvas.getByText('Failed')).toBeVisible()
    await expect(canvas.getByText('With action')).toBeVisible()

    // Hover pauses every timer, then the time starts again.
    toast('Paused', { duration: 300 })
    await userEvent.hover(await canvas.findByText('Paused'))
    await wait(600)
    await expect(canvas.getByText('Paused')).toBeVisible()
    await userEvent.unhover(canvas.getByText('Paused'))
    await waitFor(() => expect(canvas.queryByText('Paused')).toBeNull(), { timeout: 2000 })

    // So does keyboard focus on any message.
    toast('Focused', { duration: 300 })
    await canvas.findByText('Focused')
    within(messageWith('Failed')).getByRole('button', { name: 'Dismiss' }).focus()
    await wait(600)
    await expect(canvas.getByText('Focused')).toBeVisible()
    canvas.getByRole('button', { name: 'Elsewhere' }).focus()
    await waitFor(() => expect(canvas.queryByText('Focused')).toBeNull(), { timeout: 2000 })
  },
}

export const Limit: Story = {
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  name: 'Show three of each at most',
  render: () => <Toaster />,
  play: async ({ canvas }: Context) => {
    const texts = () => messages().map((item) => item.querySelector('.ads-alert__message')!.textContent)
    // The oldest timed toast makes room; the error stays.
    toast('Error A', { status: 'error' })
    toast('Timed B')
    toast('Timed C')
    toast('Timed D')
    await waitFor(() => expect(texts()).toEqual(['Error A', 'Timed C', 'Timed D']))
    // With nothing left to drop, the oldest waits and comes back when there is room.
    toast('Error E', { status: 'error' })
    toast('Error F', { status: 'error' })
    const closeG = toast('Error G', { status: 'error' })
    await waitFor(() => expect(texts()).toEqual(['Error E', 'Error F', 'Error G']))
    closeG()
    closeG()
    await waitFor(() => expect(texts()).toEqual(['Error A', 'Error E', 'Error F']))
    // Notifications have their own limit.
    notify('Payment received')
    await seen(() => canvas.getByText('Payment received'))
    await expect(messages()).toHaveLength(4)
  },
}

export const Keyboard: Story = {
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  name: 'Use messages from the keyboard',
  render: () => <><Button onClick={fn()}>Start here</Button><Toaster notificationPosition="top-end" /></>,
  play: async ({ canvas, userEvent }: Context) => {
    const start = canvas.getByRole('button', { name: 'Start here' })
    start.focus()
    toast('First', { status: 'error' })
    notify('Second', { status: 'error', description: 'Newest message.' })
    await canvas.findByText('Second')
    await expect(start).toHaveFocus()

    await userEvent.keyboard('{F8}')
    await expect(messageWith('Second')).toHaveFocus()
    await userEvent.tab()
    await expect(within(messageWith('Second')).getByRole('button', { name: 'Dismiss' })).toHaveFocus()
    // Closing moves focus to the message that is left, then back to where the person was.
    await userEvent.keyboard('{Enter}')
    await expect(messageWith('First')).toHaveFocus()
    await waitFor(() => expect(canvas.queryByText('Second')).toBeNull())

    const outside = fn()
    document.addEventListener('keydown', outside)
    await userEvent.keyboard('{Escape}')
    document.removeEventListener('keydown', outside)
    await expect(outside).not.toHaveBeenCalled()
    await expect(start).toHaveFocus()
    await waitFor(() => expect(canvas.queryByText('First')).toBeNull())
  },
}

export const SentEarly: Story = {
  name: 'Keep messages sent before the Toaster mounts',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  beforeEach: () => { toast('Sent early') },
  // Strict Mode mounts twice, which must not clear the queue.
  render: () => <StrictMode><Toaster /></StrictMode>,
  play: async ({ canvas }: Context) => {
    await seen(() => canvas.getByText('Sent early'))
    await expect(messages()).toHaveLength(1)
  },
}

export const TopCorner: Story = {
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  name: 'Keep the newest closest to the edge',
  render: () => <Screen size="wide">
    <Send messages={() => { notify('Older', { status: 'error' }); notify('Newer', { status: 'error' }) }} />
    <Toaster notificationPosition="top-start" />
  </Screen>,
  play: async ({ canvas }: Context) => {
    await canvas.findByText('Newer')
    await Promise.all(messages().flatMap((item) => item.getAnimations()).map((animation) => animation.finished))
    const screenBox = document.querySelector('.toaster-story-screen')!.getBoundingClientRect()
    const newer = messageWith('Newer').querySelector('.ads-toaster__card')!.getBoundingClientRect()
    await expect(Math.abs(newer.top - screenBox.top - 33)).toBeLessThanOrEqual(1)
    await expect(Math.abs(newer.left - screenBox.left - 33)).toBeLessThanOrEqual(1)
    await expect(newer.bottom).toBeLessThan(messageWith('Older').getBoundingClientRect().top)
  },
}

export const ClickThrough: Story = {
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  name: 'Let clicks through to the page',
  args: { onKeyDown: fn() },
  render: (args) => <Toaster {...args} />,
  play: async ({ args, canvas }: Context) => {
    toast('Changes saved.')
    await canvas.findByText('Changes saved.')
    const region = canvas.getByRole('region', { name: 'Notifications' })
    await expect(region.contains(document.elementFromPoint(20, 20))).toBe(false)
    await fireEvent.keyDown(messageWith('Changes saved.'), { key: 'a' })
    await expect(args.onKeyDown).toHaveBeenCalledOnce()
  },
}

export const Warnings: Story = {
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  name: 'Warn about usage mistakes',
  render: () => <Toaster />,
  play: async () => {
    await expect(getToasterIssues({ label: 'Notifications', dismissLabel: 'Dismiss' })).toEqual([])
    await expect(getToasterIssues({ label: ' ', dismissLabel: '' })).toHaveLength(2)
    await expect(getMessageIssues('toast', 'Saved.', {})).toEqual([])
    await expect(getMessageIssues('toast', 'Saved.', { duration: Infinity, status: 'error' })).toEqual([])
    await expect(getMessageIssues('toast', '', {})[0]).toContain('needs text first')
    await expect(getMessageIssues('toast', 'x'.repeat(81), {})[0]).toContain('one short line')
    await expect(getMessageIssues('notification', 'x'.repeat(81), {})).toEqual([])
    await expect(getMessageIssues('toast', 'Saved.', { duration: 3 })[0]).toContain('milliseconds')
    await expect(getMessageIssues('toast', 'Failed.', { duration: 5000, status: 'error' })[0]).toContain('Omit duration')
  },
}
