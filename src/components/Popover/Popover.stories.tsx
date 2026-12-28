import { StrictMode, useRef, useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fireEvent, fn, screen, waitFor, within } from 'storybook/test'
import {
  Button, Drawer, DrawerBody, DrawerHeader, DrawerSection, Icon, Popover, PopoverFooter,
} from '@joseebasanta/agentic-design-system'
import type { PopoverAlign, PopoverSide } from '@joseebasanta/agentic-design-system'
import {
  getPopoverAnchorIssues, getPopoverContentIssues, getPopoverFooterIssues, getPopoverIssues, popoverAligns, popoverSides,
} from './Popover.contract'
import { popoverDefaults } from './Popover.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { AddNote, ExplainMetric } from './examples'
import { PopoverDemo, TourPage } from './Popover.fixtures'
import './Popover.stories.css'

const defaultTables = argTableFromDefaults(popoverDefaults)

const meta = {
  title: 'Components/Popover/Popover',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-popover',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'layout'],
  component: Popover,
  parameters: { layout: 'padded', docs: { story: { inline: false, height: '360px' } } },
  args: {
    open: false, onOpenChange: fn(), anchor: { current: null },
    title: 'Weekly summary', description: 'Get an email every Monday with what your team did.',
    side: popoverDefaults.side, align: popoverDefaults.align, tail: popoverDefaults.tail,
    dismissButton: popoverDefaults.dismissButton, dismissOnOutsideClick: popoverDefaults.dismissOnOutsideClick,
  },
  argTypes: {
    open: { control: false },
    onOpenChange: { control: false },
    anchor: { control: false },
    children: { control: false },
    title: { control: 'text' },
    description: { control: 'text' },
    leadingIcon: { control: false },
    footer: { control: false },
    side: { control: 'inline-radio', options: popoverSides, table: defaultTables.side },
    align: { control: 'inline-radio', options: popoverAligns, table: defaultTables.align },
    tail: { control: 'boolean', table: defaultTables.tail },
    dismissButton: { control: 'boolean', table: defaultTables.dismissButton },
    dismissLabel: { control: 'text', table: defaultTables.dismissLabel },
    dismissOnOutsideClick: { control: 'boolean', table: defaultTables.dismissOnOutsideClick },
    'aria-label': { control: 'text' },
    ref: { control: false },
  },
} satisfies Meta<typeof Popover>
export default meta
type Story = StoryObj<typeof meta>

const framed = { layout: 'padded', controls: { disable: true }, docs: { story: { inline: false, height: '440px' } } }
const gallery = { layout: 'padded', controls: { disable: true } }

const popover = (name?: string | RegExp) => screen.getByRole<HTMLDivElement>('dialog', name ? { name } : undefined)
const inPopover = () => within(popover())
const closed = () => waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
/** Wait until it is in place and visible. */
const opened = async (name?: string | RegExp) => {
  await waitFor(async () => {
    await expect(popover(name)).toBeVisible()
    await expect(popover(name).getAnimations({ subtree: true })).toHaveLength(0)
  })
  return popover(name)
}
const box = (element: Element) => element.getBoundingClientRect()
/** Where the tail points: the middle of its tip. */
const tip = (panel: Element) => {
  const { left, right, top, bottom } = box(panel.querySelector('.ads-popover__tail-fill')!)
  return { x: (left + right) / 2, y: (top + bottom) / 2 }
}

/** Open it, and close it with the button, Escape or a click outside. Then try another side. */
export const Playground: Story = {
  tags: ['!manifest'],
  render: ({ open, onOpenChange, ...args }) => {
    const { anchor, ...props } = args
    void anchor
    return <PopoverDemo key={String(open)} {...props} initialOpen={open} onOpenChange={onOpenChange} leadingIcon={<Icon name="mail-line" />}
      footer={<PopoverFooter>
        <Button size="small" appearance="neutral" visualStyle="stroke" onClick={() => {}}>Not now</Button>
        <Button size="small" onClick={() => {}}>Turn on</Button>
      </PopoverFooter>} />
  },
}

const end = fn()

/**
 * Show people around, one step at a time. A stray click does not end the tour.
 * Copy `examples/ProductTour.tsx`: it is an example, not a package export.
 */
export const Tour: Story = {
  name: 'Show people around',
  parameters: framed,
  render: () => <TourPage onEnd={end} />,
  play: async ({ canvas, userEvent, step }) => {
    end.mockClear()
    const start = canvas.getByRole('button', { name: 'Show me around' })
    await step('It points at the first thing, and Next has the focus', async () => {
      await userEvent.click(start)
      const panel = await opened('Your boards live here')
      await expect(panel).toHaveAccessibleDescription('Everything your team works on, newest first.')
      await expect(inPopover().getByRole('button', { name: 'Next' })).toHaveFocus()
      await expect(inPopover().queryByRole('button', { name: 'Back' })).toBeNull()
      await expect(inPopover().getByText('Step 1 of 3')).toBeVisible()
      if (window.innerWidth > 700) {
        await expect(panel).toHaveAttribute('data-side', 'right')
        const target = box(canvas.getByRole('link', { name: 'Boards' }))
        await expect(Math.abs(tip(panel).y - (target.top + target.height / 2))).toBeLessThanOrEqual(1)
      }
    })
    await step('A click outside does not end it, and the page works', async () => {
      await userEvent.click(canvas.getByRole('navigation'))
      await expect(popover()).toBeVisible()
      await expect(end).not.toHaveBeenCalled()
      inPopover().getByRole('button', { name: 'Next' }).focus()
    })
    await step('Enter goes to the next step, and the popover moves', async () => {
      await userEvent.keyboard('{Enter}')
      const panel = await opened('Find anything')
      await expect(inPopover().getByRole('button', { name: 'Next' })).toHaveFocus()
      const target = box(canvas.getByRole('button', { name: 'Search' }))
      await expect(Math.abs(tip(panel).x - (target.left + target.width / 2))).toBeLessThanOrEqual(1)
      await userEvent.click(inPopover().getByRole('button', { name: 'Back' }))
      await opened('Your boards live here')
      await userEvent.click(inPopover().getByRole('button', { name: 'Next' }))
      await userEvent.click(inPopover().getByRole('button', { name: 'Next' }))
      await opened('Work together')
    })
    await step('Done ends it', async () => {
      await userEvent.click(inPopover().getByRole('button', { name: 'Done' }))
      await closed()
      await expect(end).toHaveBeenLastCalledWith(true)
    })
    await step('Escape ends it early, also from the page', async () => {
      await userEvent.click(start)
      await opened()
      start.focus()
      await userEvent.keyboard('{Escape}')
      await closed()
      await expect(end).toHaveBeenLastCalledWith(false)
      await expect(start).toHaveFocus()
    })
  },
}

/**
 * Explain a word where people read it, only when they ask. It works on a phone, unlike hover.
 * Copy `examples/ExplainMetric.tsx`: it is an example, not a package export.
 */
export const Explain: Story = {
  name: 'Explain a word',
  parameters: framed,
  render: () => (
    <div className="popover-story-metric">
      <div className="ads-type-label-sm">
        Churn rate
        <ExplainMetric name="Churn rate" meaning="The share of customers who left this month. Lower is better." href="#churn" />
      </div>
      <p className="ads-type-title-h5">2.4%</p>
    </div>
  ),
  play: async ({ canvas, userEvent, step }) => {
    const button = canvas.getByRole('button', { name: 'About churn rate' })
    await step('Focus starts on the popover, so the title is read first', async () => {
      await userEvent.click(button)
      const panel = await opened('Churn rate')
      await expect(panel).toHaveFocus()
      await expect(button).toHaveAttribute('aria-expanded', 'true')
      await expect(panel).toHaveAttribute('data-side', 'top')
      await expect(box(button).top - box(panel).bottom).toBe(12)
    })
    await step('The button closes it again', async () => {
      await userEvent.click(button)
      await closed()
      await expect(button).toHaveFocus()
    })
    await step('Tab goes through it, then on to the page, which closes it', async () => {
      await userEvent.keyboard('{Enter}')
      await opened()
      await userEvent.tab()
      await expect(inPopover().getByRole('link', { name: 'How we calculate it' })).toHaveFocus()
      await userEvent.tab()
      await expect(inPopover().getByRole('button', { name: 'Close' })).toHaveFocus()
      await userEvent.keyboard('{Escape}')
      await closed()
      await expect(button).toHaveFocus()
    })
  },
}

const save = fn()

/**
 * One quick change next to the thing it changes. For more than two fields, use a Modal or a Drawer.
 * Copy `examples/AddNote.tsx`: it is an example, not a package export.
 */
export const QuickChange: Story = {
  name: 'Change one thing',
  parameters: framed,
  render: () => (
    <div className="popover-story-row">
      <span className="ads-type-label-sm">Invoice 2041</span>
      <AddNote onSave={async (note) => {
        await save(note)
        if (note === 'offline') throw new Error('No connection')
      }} />
    </div>
  ),
  play: async ({ canvas, userEvent, step }) => {
    save.mockClear()
    const button = canvas.getByRole('button', { name: 'Add note' })
    const field = () => inPopover().getByRole('textbox', { name: 'Note' })
    await step('autoFocus starts in the field', async () => {
      await userEvent.click(button)
      const panel = await opened('Add a note')
      await expect(field()).toHaveFocus()
      if (window.innerWidth > 400) await expect(Math.round(box(panel).right - box(button).right)).toBe(0)
    })
    await step('Mistakes stay next to the field', async () => {
      await userEvent.keyboard('{Enter}')
      await expect(field()).toHaveAccessibleDescription(/Write a note first/)
      await userEvent.type(field(), 'offline{Enter}')
      await waitFor(() => expect(field()).toHaveAccessibleDescription(/could not save/))
    })
    await step('A click outside closes it and keeps the text', async () => {
      await userEvent.click(canvas.getByText('Invoice 2041'))
      await closed()
      await userEvent.click(button)
      await opened()
      await expect(field()).toHaveValue('offline')
    })
    await step('Save', async () => {
      await userEvent.clear(field())
      await userEvent.type(field(), 'Paid by card')
      await userEvent.click(inPopover().getByRole('button', { name: 'Save note' }))
      await expect(save).toHaveBeenLastCalledWith('Paid by card')
      await closed()
      await expect(button).toHaveFocus()
    })
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

// Each popover takes the focus, which would close the one before it. So the matrices use dismissOnOutsideClick={false}.
const icon = <Icon name="user-6-line" />
const text = { title: 'Insert Popover', description: 'Insert popover description here. It would look much better as three lines of text.' }
const buttons = (<>
  <Button size="small" appearance="neutral" visualStyle="stroke" onClick={fn()}>Back</Button>
  <Button size="small" onClick={fn()}>Next</Button>
</>)
const stepper = <PopoverFooter leadingContent="Step 1 of 4">{buttons}</PopoverFooter>

export const Panels: Story = {
  name: 'Figma Matrix · contents',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="popover-story-page">
    <PopoverDemo {...text} button="1" initialOpen dismissOnOutsideClick={false} at={{ left: 16, top: 16 }} leadingIcon={icon} footer={stepper} />
    <PopoverDemo {...text} button="2" initialOpen dismissOnOutsideClick={false} at={{ left: 338, top: 16 }} leadingIcon={icon} footer={<PopoverFooter>{buttons}</PopoverFooter>} tail={false} />
    <PopoverDemo {...text} button="3" initialOpen dismissOnOutsideClick={false} at={{ left: 696, top: 16 }} footer={<PopoverFooter><Button size="small" onClick={fn()}>Turn on</Button></PopoverFooter>} />
    <PopoverDemo {...text} button="4" initialOpen dismissOnOutsideClick={false} at={{ left: 1036, top: 16 }} leadingIcon={icon} />
    <PopoverDemo {...text} button="5" initialOpen dismissOnOutsideClick={false} at={{ left: 16, top: 400 }} dismissButton={false} footer={<PopoverFooter fullWidth={false}>{buttons}</PopoverFooter>} />
    <PopoverDemo button="6" title="Only a title" initialOpen dismissOnOutsideClick={false} at={{ left: 356, top: 400 }} />
    <PopoverDemo button="7" title="Your storage is almost full, so new files may not be saved" initialOpen dismissOnOutsideClick={false} at={{ left: 696, top: 400 }}
      footer={<PopoverFooter><Button size="small" appearance="neutral" visualStyle="stroke" onClick={fn()}>Remind me tomorrow</Button><Button size="small" onClick={fn()}>Buy more storage</Button></PopoverFooter>}>
      <p>Extra content goes here.</p>
    </PopoverDemo>
    <PopoverDemo button="8" aria-label="Preview" initialOpen dismissOnOutsideClick={false} at={{ left: 1036, top: 400 }}><p>Only content, without a title. The first line does not go under the close button.</p></PopoverDemo>
  </div>,
  play: async () => {
    await waitFor(() => expect(screen.getAllByRole('dialog')).toHaveLength(8))
    const [first, stretch, noIcon, , , title] = screen.getAllByRole('dialog')
    const from = box(first)
    await expect([from.width, from.height]).toEqual([320, 240])
    const place = (selector: string) => {
      const { left, top, width, height } = box(first.querySelector(selector)!)
      return [left - from.left, top - from.top, width, height].map(Math.round)
    }
    // Figma positions, from the corner of the panel.
    await expect(place('.ads-key-icon')).toEqual([20, 20, 48, 48])
    await expect(place('h2')).toEqual([20, 84, 280, 24])
    await expect(place('.ads-popover__text p')).toEqual([20, 112, 280, 40])
    await expect(place('.ads-popover__close')).toEqual([280, 16, 24, 24])
    await expect(place('.ads-popover-footer')).toEqual([1, 171, 318, 68])
    await expect(place('.ads-popover-footer .ads-button')).toEqual([128, 188, 80, 36])
    await expect(place('.ads-popover__tail').slice(1)).toEqual([-8, 24, 24])
    await expect([...stretch.querySelectorAll('.ads-popover-footer .ads-button')].map((button) => box(button).width)).toEqual([134, 134])
    await expect(getComputedStyle(stretch.querySelector('.ads-popover__tail') ?? document.createElement('i')).display).not.toBe('block')
    // The title and the close button share one middle line.
    for (const panel of [noIcon, title]) {
      const [heading, close] = [box(panel.querySelector('h2')!), box(panel.querySelector('.ads-popover__close')!)]
      await expect(heading.top + 12).toBe(close.top + 12)
    }
  },
}

const places: [PopoverSide, PopoverAlign, number, number][] = [
  ['bottom', 'start', 32, 16], ['bottom', 'center', 440, 16], ['bottom', 'end', 850, 16],
  ['top', 'start', 32, 480], ['top', 'center', 440, 480], ['top', 'end', 850, 480],
  ['end', 'start', 16, 540], ['end', 'center', 320, 640], ['end', 'end', 16, 800],
  ['start', 'start', 1080, 540], ['start', 'center', 820, 640], ['start', 'end', 1080, 800],
]

export const Placements: Story = {
  name: 'Figma Matrix · tail',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="popover-story-page" style={{ inlineSize: 1160 }}>{places.map(([side, align, left, top]) =>
    <PopoverDemo key={side + align} title={`${side}, ${align}`} description="Points at its button." button="Here" initialOpen dismissOnOutsideClick={false} at={{ left, top }} side={side} align={align}
      style={{ inlineSize: 200 }} />)}</div>,
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(screen.getAllByRole('dialog')).toHaveLength(12))
    const panels = screen.getAllByRole('dialog')
    for (const [index, [side, align]] of places.entries()) {
      const panel = box(panels[index])
      const target = box(canvasElement.querySelectorAll('.popover-story-spot > .ads-button')[index])
      const physical = side === 'start' ? 'left' : side === 'end' ? 'right' : side
      await expect(panels[index]).toHaveAttribute('data-side', physical)
      await expect(panels[index]).toHaveAttribute('data-tail')
      const vertical = side === 'top' || side === 'bottom'
      const distance = { top: target.top - panel.bottom, bottom: panel.top - target.bottom, left: target.left - panel.right, right: panel.left - target.right }[physical]
      await expect(Math.abs(distance - 12)).toBeLessThanOrEqual(0.5)
      const [at, middle, from, to] = vertical
        ? [tip(panels[index]).x, target.left + target.width / 2, panel.left, panel.right]
        : [tip(panels[index]).y, target.top + target.height / 2, panel.top, panel.bottom]
      await expect(Math.abs(at - middle)).toBeLessThanOrEqual(1)
      // As in Figma: 40 px from the corner, or in the middle.
      const wanted = align === 'start' ? from + 40 : align === 'end' ? to - 40 : (from + to) / 2
      await expect(Math.abs(at - wanted)).toBeLessThanOrEqual(1)
    }
  },
}

export const ThemeSurfaces: Story = {
  name: 'Use readable colors in every theme',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="popover-story-themes">{(['light', 'dark'] as const).flatMap((mode) => (['gray', 'slate'] as const).map((neutral) =>
    <div key={mode + neutral} data-color-scope="" data-color-mode={mode} data-color-brand="blue" data-color-neutral={neutral} className="popover-story-theme">
      <PopoverDemo {...text} button={`${mode} ${neutral}`} initialOpen dismissOnOutsideClick={false} leadingIcon={icon} footer={stepper} />
    </div>))}</div>,
}

export const NoRoom: Story = {
  name: 'Move to another side, and scroll long content',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: function Render() {
    const [long, setLong] = useState(false)
    return <div className="popover-story-page" style={{ inlineSize: 'auto', blockSize: 'calc(100vh - 32px)' }}>
      <PopoverDemo {...text} button="Low" at={{ left: 0, bottom: 0 }} />
      <PopoverDemo {...text} button="Edge" at={{ right: 0, top: 0 }} side="end" />
      <PopoverDemo title="Long text" button="Long" at={{ left: 0, top: 120 }}>
        {(long ? [1, 2, 3, 4, 5, 6, 7, 8] : [1]).map((part) => <p key={part}>{'This is much more than people want to read here. '.repeat(5)}</p>)}
        <Button size="small" onClick={() => setLong(true)}>Read more</Button>
      </PopoverDemo>
      <div dir="rtl"><PopoverDemo {...text} button="Mirrored" at={{ left: 0, top: 60 }} side="start" /></div>
    </div>
  },
  play: async ({ canvas, userEvent, step }) => {
    const open = async (name: string) => {
      const button = canvas.getByRole('button', { name })
      await userEvent.click(button)
      return { button: box(button), panel: await opened() }
    }
    const close = async () => { await userEvent.keyboard('{Escape}'); await closed() }
    await step('Above a button at the bottom', async () => {
      const { button, panel } = await open('Low')
      await expect(panel).toHaveAttribute('data-side', 'top')
      await expect(button.top - box(panel).bottom).toBeCloseTo(12, 0)
      await close()
    })
    await step('To the other side, or below on a phone', async () => {
      const { panel } = await open('Edge')
      const wide = document.documentElement.clientWidth > 420
      await expect(panel).toHaveAttribute('data-side', wide ? 'left' : 'bottom')
      await expect(box(panel).right).toBeLessThanOrEqual(document.documentElement.clientWidth - 8)
      await close()
    })
    await step('In a right-to-left page, start is the right side', async () => {
      const { panel } = await open('Mirrored')
      if (document.documentElement.clientWidth > 520) await expect(panel).toHaveAttribute('data-side', 'right')
      await close()
    })
    await step('Long content stays in the window and scrolls', async () => {
      const { panel } = await open('Long')
      await userEvent.click(inPopover().getByRole('button', { name: 'Read more' }))
      const scroller = panel.querySelector('.ads-popover__panel')!
      await waitFor(() => expect(scroller.scrollHeight).toBeGreaterThan(scroller.clientHeight))
      await waitFor(() => expect(box(panel).bottom).toBeLessThanOrEqual(window.innerHeight - 8))
      scroller.scrollTop = 40
      window.dispatchEvent(new Event('resize'))
      await expect(scroller.scrollTop).toBe(40)
      await close()
    })
  },
}

const ask = fn()

export const Closing: Story = {
  name: 'Close, refuse to close, and move the focus',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: function Render() {
    const [drawer, setDrawer] = useState(false)
    const [open, setOpen] = useState(false)
    const [second, setSecond] = useState(false)
    const locked = useRef<HTMLButtonElement>(null)
    const other = useRef<HTMLButtonElement>(null)
    return <StrictMode>
      <PopoverDemo {...text} button="First" onOpenChange={ask} footer={stepper} after={<Button size="small" onClick={fn()}>After</Button>} />
      <Button ref={locked} size="small" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>Locked</Button>
      <Button ref={other} size="small" onClick={() => setOpen(false)}>Unlock</Button>
      <Popover anchor={second ? other : locked} open={open} onOpenChange={ask} title={second ? 'Second place' : 'First place'}>
        <Button size="small" autoFocus onClick={() => setSecond(!second)}>Move</Button>
      </Popover>
      <Button size="small" onClick={() => setDrawer(true)}>Open drawer</Button>
      <Drawer open={drawer} onOpenChange={setDrawer}>
        <DrawerHeader title="Drawer" />
        <DrawerBody><DrawerSection><PopoverDemo {...text} button="In drawer" /></DrawerSection></DrawerBody>
      </Drawer>
    </StrictMode>
  },
  play: async ({ canvas, userEvent, step }) => {
    ask.mockClear()
    const first = canvas.getByRole('button', { name: 'First' })
    const after = canvas.getByRole('button', { name: 'After' })
    await step('Closed, it has no content', async () => {
      await expect(document.querySelector('.ads-popover')).toBeEmptyDOMElement()
    })
    await step('Tab leaves at the end, and closes it', async () => {
      await userEvent.click(first)
      await opened()
      for (const name of ['Close', 'Back', 'Next']) {
        await userEvent.tab()
        await expect(inPopover().getByRole('button', { name })).toHaveFocus()
      }
      await userEvent.tab()
      await expect(after).toHaveFocus()
      await closed()
      await expect(after).toHaveFocus()
      await expect(ask.mock.calls).toEqual([[true], [false]])
    })
    await step('A press outside on something else keeps the focus there', async () => {
      await userEvent.click(first)
      await opened()
      await userEvent.click(after)
      await closed()
      await expect(after).toHaveFocus()
    })
    await step('The product can refuse', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Locked' }))
      await opened('First place')
      ask.mockClear()
      await userEvent.keyboard('{Escape}')
      await fireEvent.pointerDown(document.body)
      await expect(ask.mock.calls).toEqual([[false], [false]])
      await expect(popover('First place')).toBeVisible()
    })
    await step('Another anchor moves it, without asking to close', async () => {
      ask.mockClear()
      await userEvent.click(inPopover().getByRole('button', { name: 'Move' }))
      await opened('Second place')
      await expect(inPopover().getByRole('button', { name: 'Move' })).toHaveFocus()
      await expect(ask).not.toHaveBeenCalled()
      await userEvent.click(canvas.getByRole('button', { name: 'Unlock' }))
      await closed()
    })
    await step('Escape closes only the popover, not the drawer it is in', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Open drawer' }))
      const button = await screen.findByRole('button', { name: 'In drawer' })
      await userEvent.click(button)
      await opened('Insert Popover')
      await userEvent.keyboard('{Escape}')
      await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Insert Popover' })).toBeNull())
      await expect(screen.getByRole('dialog', { name: 'Drawer' })).toBeVisible()
      await expect(button).toHaveFocus()
      await userEvent.keyboard('{Escape}')
      await closed()
    })
  },
}

export const Contract: Story = {
  name: 'Mistakes in untyped code',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <PopoverDemo title="A mistake" initialOpen {...{ side: 'left', align: 'middle', size: 'large' } as object} />,
  play: async () => {
    const panel = await opened()
    await expect(panel).toHaveAttribute('data-side', 'bottom')
    await expect(panel).not.toHaveAttribute('size')
    const good = { open: true, onOpenChange: fn(), anchor: {}, title: 'Share' }
    await expect(getPopoverIssues(good)).toEqual([])
    await expect(getPopoverIssues({ ...good, title: undefined, 'aria-label': 'Share' })).toEqual([])
    await expect(getPopoverIssues({ anchor: {}, title: 'Share' })[0]).toContain('needs open')
    await expect(getPopoverIssues({ ...good, onOpenChange: undefined })[0]).toContain('needs onOpenChange')
    await expect(getPopoverIssues({ ...good, anchor: undefined, title: ' ' })).toHaveLength(2)
    await expect(getPopoverIssues({ ...good, side: 'left', align: 'middle', size: 'large', onDismiss: fn() })).toHaveLength(4)
    await expect(getPopoverIssues({ ...good, dismissButton: false, dismissLabel: 'Close' })[0]).toContain('dismissLabel is ignored')
    await expect(getPopoverContentIssues({ hasAction: false, dismissOnOutsideClick: false })[0]).toContain('needs a button')
    await expect(getPopoverContentIssues({ hasAction: false, dismissOnOutsideClick: true })).toEqual([])
    await expect(getPopoverAnchorIssues({ hasAttribute: () => false })[0]).toContain('aria-haspopup and aria-expanded')
    await expect(getPopoverAnchorIssues({ hasAttribute: () => true })).toEqual([])
    await expect(getPopoverFooterIssues({ children: 'x' }, true)).toEqual([])
    await expect(getPopoverFooterIssues({ leadingContent: 'x', fullWidth: true }, false)).toHaveLength(3)
  },
}
