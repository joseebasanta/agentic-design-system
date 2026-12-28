import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { FileUploadCard } from '@joseebasanta/agentic-design-system'
import { argTableFromDefaults } from '../../storybook/argTable'
import { fileUploadCardDefaults } from './FileUpload.defaults'
import './FileUpload.stories.css'

const defaultTables = argTableFromDefaults(fileUploadCardDefaults)

const meta = {
  title: 'Components/FileUpload/FileUploadCard',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-fileuploadcard',
  component: FileUploadCard,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'forms'],
  parameters: { layout: 'padded' },
  args: { children: 'my-cv.pdf', status: 'uploading', progress: 50, description: '60 KB of 120 KB', onRemove: fn(), onRetry: fn() },
  argTypes: {
    children: { control: 'text' }, description: { control: 'text' }, statusLabel: { control: 'text' }, removeLabel: { control: 'text' },
    retryLabel: { control: 'text', table: defaultTables.retryLabel },
    status: { control: 'select', options: ['uploading', 'success', 'error'] },
    progress: { control: { type: 'range', min: 0, max: 100 } },
    media: { control: false }, onRemove: { control: false }, onRetry: { control: false }, ref: { control: false },
  },
  decorators: [(Story) => <div className="file-upload-story"><Story /></div>],
} satisfies Meta<typeof FileUploadCard>
export default meta
type Story = StoryObj<typeof meta>

/** While it uploads: how much is done, a bar, and a cross to stop it. */
export const Uploading: Story = {}

/** Say what went wrong in `statusLabel`, and offer to try again. */
export const Failed: Story = { args: { status: 'error', progress: undefined, description: '120 KB', statusLabel: 'No connection' } }

/** Without a `status`, for a file that is already there, such as one from an earlier visit. */
export const SavedFile: Story = { name: 'Saved file', args: { status: undefined, progress: undefined, description: '120 KB' } }
