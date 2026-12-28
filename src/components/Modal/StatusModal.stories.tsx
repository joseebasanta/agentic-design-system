import type { ComponentType } from 'react'
import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect, fireEvent, fn, screen, waitFor } from 'storybook/test'
import { Button, Checkbox, ModalFooter, StatusModal } from '@joseebasanta/agentic-design-system'
import type { StatusModalProps } from '@joseebasanta/agentic-design-system'
import { getStatusModalContentIssues, getStatusModalIssues, modalStatuses, statusModalAligns } from './Modal.contract'
import { statusModalDefaults } from './Modal.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { StatusModalDemo } from './Modal.fixtures'
import './Modal.stories.css'

const defaultTables = argTableFromDefaults(statusModalDefaults)

const meta = {
  title: 'Components/Modal/StatusModal',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-statusmodal',
  component: StatusModal,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'feedback'],
  parameters: { layout: 'padded', docs: { story: { inline: false, height: '360px' } } },
  args: {
    open: false, onOpenChange: fn(), status: 'error', title: 'Remove Sophia from the team?', description: 'Sophia loses access today. You can invite them again later.',
    children: <ModalFooter>
      <Button size="small" appearance="neutral" visualStyle="stroke" onClick={fn()}>Cancel</Button>
      <Button size="small" appearance="error" onClick={fn()}>Remove Sophia</Button>
    </ModalFooter>,
  },
  argTypes: {
    status: { control: 'inline-radio', options: modalStatuses },
    align: { control: 'inline-radio', options: statusModalAligns, table: defaultTables.align },
    title: { control: 'text' }, description: { control: 'text' },
    open: { control: false }, onOpenChange: { control: false }, children: { control: false }, ref: { control: false },
  },
  render: ({ open, onOpenChange, ...args }) => <StatusModalDemo key={String(open)} {...args} initialOpen={open} onOpenChange={onOpenChange} />,
} satisfies Meta<typeof StatusModal>
export default meta
type Story = StoryObj<typeof meta>
type Context = StoryContext<StatusModalProps>

const current = () => document.querySelector<HTMLDialogElement>('dialog')!
const opened = () => waitFor(async () => {
  await expect(current().open).toBe(true)
  await expect(current().getAnimations({ subtree: true })).toHaveLength(0)
})

/** The title asks, the description says what happens, and the button names the action, not "OK". */
export const AskFirst: Story = { name: 'Ask before a big step' }

/** Only for results people wait for, such as a payment. For everything else, use a toast. */
export const ShowResult: Story = {
  name: 'Show an important result',
  args: {
    status: 'success', title: 'Payment received', description: 'You can use every premium feature from now on.',
    children: <ModalFooter>
      <Button size="small" appearance="neutral" visualStyle="stroke" onClick={fn()}>Close</Button>
      <Button size="small" onClick={fn()}>View receipt</Button>
    </ModalFooter>,
  },
}

/** `align="center"` suits news without a question. Let people say that they do not want to see it again. */
export const TellNews: Story = {
  name: 'Tell people something new',
  args: {
    status: 'information', align: 'center', title: 'Write together', description: 'You and your team can now change the same document at the same time.',
    children: <ModalFooter leadingContent={<Checkbox label="Don't show it again" />}>
      <Button size="small" onClick={fn()}>Got it</Button>
    </ModalFooter>,
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

const gallery = { layout: 'padded', controls: { disable: true } }
const footer = <ModalFooter leadingContent={<Checkbox label="Don't show it again" />}>
  <Button size="small" appearance="neutral" visualStyle="stroke" onClick={fn()}>Cancel</Button>
  <Button size="small" onClick={fn()}>Continue</Button>
</ModalFooter>
const text = { title: 'Insert status modal title', description: 'Insert your status modal description here. It would look better as two lines of text.' }

/** One modal can be open at a time, so each check opens one after the other. */
export const Matrix: Story = {
  name: 'Figma Matrix · statuses and alignments',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="modal-story-page">{modalStatuses.flatMap((status) => statusModalAligns.map((align) =>
    <StatusModalDemo key={status + align} button={`${status} ${align}`} status={status} align={align} {...text}>{footer}</StatusModalDemo>))}</div>,
  play: async ({ canvas, userEvent, step }: Context) => {
    for (const status of modalStatuses) {
      for (const align of statusModalAligns) {
        await step(`${status} ${align}`, async () => {
          const button = canvas.getByRole('button', { name: `${status} ${align}` })
          await userEvent.click(button)
          const role = status === 'error' || status === 'warning' ? 'alertdialog' : 'dialog'
          const dialog = await screen.findByRole<HTMLDialogElement>(role, { name: text.title })
          await waitFor(() => expect(dialog.getAnimations({ subtree: true })).toHaveLength(0))
          await expect(dialog).toHaveAccessibleDescription(text.description)
          const box = dialog.getBoundingClientRect()
          if (window.innerWidth >= 472) await expect([box.width, box.height]).toEqual([440, align === 'center' ? 232 : 176])
          // A click outside is not an answer to a question.
          await fireEvent.mouseDown(dialog)
          await fireEvent.click(dialog)
          await expect(dialog.open).toBe(role === 'alertdialog')
          if (dialog.open) await userEvent.keyboard('{Escape}')
          await waitFor(() => expect(screen.queryByRole(role)).toBeNull())
          await expect(button).toHaveFocus()
        })
      }
    }
  },
}

export const StartPanel: Story = {
  name: 'Figma Matrix · icon at the start',
  tags: ['test-only', '!manifest'],
  args: { ...text, open: true, status: 'error', children: footer },
  parameters: gallery,
  decorators: [(Story) => <div className="modal-story-page"><Story /></div>],
  play: opened,
}

export const CenterPanel: Story = {
  name: 'Figma Matrix · icon in the middle, dark',
  tags: ['test-only', '!manifest'],
  args: { ...text, open: true, status: 'success', align: 'center', children: footer },
  parameters: gallery,
  decorators: [(Story) => <div className="modal-story-page" data-color-scope="" data-color-mode="dark" data-color-brand="blue" data-color-neutral="gray"><Story /></div>],
  play: opened,
}

export const Contract: Story = {
  name: 'Mistakes in untyped code',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => {
    const Untyped = StatusModal as unknown as ComponentType<Record<string, unknown>>
    return <Untyped open onOpenChange={fn()} status="feature" title="New" description="Something new" align="end">{footer}</Untyped>
  },
  play: async () => {
    await opened()
    await expect(screen.getByRole('dialog', { name: 'New' }).querySelector('.ads-modal--information')).not.toBeNull()
    const good = { open: true, onOpenChange: fn(), status: 'error', title: 'Delete it?', description: 'For ever.' }
    await expect(getStatusModalIssues(good)).toEqual([])
    await expect(getStatusModalIssues({ ...good, status: undefined })[0]).toContain('renders as information')
    await expect(getStatusModalIssues({ ...good, align: 'end' })[0]).toContain('renders as start')
    await expect(getStatusModalIssues({ ...good, title: '', description: '' })).toHaveLength(2)
    await expect(getStatusModalContentIssues({ hasAction: true })).toEqual([])
    await expect(getStatusModalContentIssues({ hasAction: false })[0]).toContain('needs a ModalFooter')
  },
}
