import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { ImageUpload } from '@joseebasanta/agentic-design-system'
import { argTableFromDefaults } from '../../storybook/argTable'
import { imageUploadDefaults } from './FileUpload.defaults'

const defaultTables = argTableFromDefaults(imageUploadDefaults)
const logo = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8"><path fill="#335cff" d="M0 0h8v8H0z"/><path d="M2.5 5.5 4 2.5l1.5 3z" fill="#fff"/></svg>')}`

const meta = {
  title: 'Components/FileUpload/ImageUpload',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-imageupload',
  component: ImageUpload,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['autodocs', 'beta', 'forms'],
  parameters: { layout: 'padded' },
  args: { label: 'Company logo', description: 'PNG or JPEG, up to 5 MB.', maxSize: 5 * 1024 * 1024, fallback: 'company', onFileAdd: fn(), onFileReject: fn(), onRemove: fn() },
  argTypes: {
    label: { control: 'text' }, description: { control: 'text' }, src: { control: 'text' }, error: { control: 'text' }, maxSize: { control: 'number' },
    accept: { control: 'text', table: defaultTables.accept },
    fallback: { control: 'inline-radio', options: ['person', 'company'], table: defaultTables.fallback },
    compact: { control: 'boolean', table: defaultTables.compact },
    loading: { control: 'boolean', table: defaultTables.loading },
    disabled: { control: 'boolean', table: defaultTables.disabled },
    uploadLabel: { control: 'text', table: defaultTables.uploadLabel },
    changeLabel: { control: 'text', table: defaultTables.changeLabel },
    removeLabel: { control: 'text', table: defaultTables.removeLabel },
    onFileAdd: { control: false }, onFileReject: { control: false }, onRemove: { control: false }, ref: { control: false },
  },
} satisfies Meta<typeof ImageUpload>
export default meta
type Story = StoryObj<typeof meta>

/** Without an image, a building stands in for a company. */
export const CompanyLogo: Story = { name: 'Company logo' }

/** With an image, people can change it or remove it. */
export const WithImage: Story = { name: 'With an image', args: { src: logo } }

/** Where the page already says which image it is. Screen readers still say the label. */
export const Compact: Story = { args: { src: logo, compact: true, description: undefined } }
