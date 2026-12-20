import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { Alert, LinkButton } from '@joseebasanta/agentic-design-system'
import type { AlertProps, AlertSize, AlertStatus, AlertVisualStyle } from '@joseebasanta/agentic-design-system'
import { alertDefaults } from './Alert.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { TrialNotice } from './examples'
import './Alert.stories.css'

const defaultTables = argTableFromDefaults(alertDefaults)

const meta = {
  title: 'Components/Alert',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'feedback'],
  component: Alert,
  parameters: { layout: 'centered' },
  args: {
    children: 'Your changes were saved.',
    status: alertDefaults.status,
    visualStyle: alertDefaults.visualStyle,
    size: alertDefaults.size,
    hideIcon: alertDefaults.hideIcon,
    announce: alertDefaults.announce,
    dismissLabel: alertDefaults.dismissLabel,
  },
  argTypes: {
    children: { control: 'text' },
    title: { control: 'text' },
    status: { control: 'select', options: ['error', 'warning', 'success', 'information', 'feature'], table: defaultTables.status },
    visualStyle: { control: 'select', options: ['lighter', 'light', 'stroke', 'filled'], table: defaultTables.visualStyle },
    size: { control: 'select', options: ['x-small', 'small', 'large'], table: defaultTables.size },
    hideIcon: { control: 'boolean', table: defaultTables.hideIcon },
    announce: { control: 'boolean', table: defaultTables.announce },
    dismissLabel: { control: 'text', table: defaultTables.dismissLabel },
    statusLabel: { control: 'text', table: defaultTables.none },
    actions: { control: false },
    onDismiss: { control: false },
    icon: { control: false },
  },
} satisfies Meta<AlertProps>
export default meta
type Story = StoryObj<AlertProps>

export const Playground: Story = {
  render: (args) => <div className="alert-story-stack"><Alert {...args} onDismiss={fn()} /></div>,
}

const gallery = { layout: 'padded', controls: { disable: true } }

export const FailedSignIn: Story = {
  name: 'Report a failed sign-in',
  parameters: { ...gallery, docs: { description: { story: 'An error near the form. `announce` makes it role="alert" so screen readers read it when it appears. The status is part of the accessible text ("Error").' } } },
  render: () => <div className="alert-story-stack">
    <Alert status="error" announce actions={<LinkButton href="#reset">Reset password</LinkButton>}>Incorrect email or password.</Alert>
  </div>,
  play: async ({ canvas }: StoryContext<AlertProps>) => {
    const alert = canvas.getByRole('alert')
    await expect(alert).toHaveTextContent('Incorrect email or password.')
    await expect(canvas.getByRole('img', { name: 'Error' })).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'Reset password' })).toHaveAttribute('href', '#reset')
  },
}

export const Dismissible: Story = {
  name: 'Let people dismiss a notice',
  parameters: { ...gallery, docs: { description: { story: 'A real component, `examples/TrialNotice.tsx`. `onDismiss` shows a close button; the owner removes the alert and moves focus to a sensible place.' } } },
  render: () => <TrialNotice />,
  play: async ({ canvas, userEvent }: StoryContext<AlertProps>) => {
    await expect(canvas.getByText('Your trial ends in 3 days')).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Dismiss trial notice' }))
    await expect(canvas.queryByText('Your trial ends in 3 days')).toBeNull()
    await expect(canvas.getByRole('heading', { name: 'Projects' })).toHaveFocus()
  },
}

const statuses: AlertStatus[] = ['error', 'warning', 'success', 'information', 'feature']
const styles: AlertVisualStyle[] = ['filled', 'light', 'lighter', 'stroke']

function Matrix({ size }: { size: AlertSize }) {
  return <div className="alert-story-matrix">{statuses.flatMap(status => styles.map(visualStyle =>
    <Alert key={`${status}-${visualStyle}`} status={status} visualStyle={visualStyle} size={size}
      title={size === 'large' ? 'Insert your alert title here!' : undefined}
      actions={size === 'large'
        ? <><LinkButton href="#upgrade">Upgrade</LinkButton><span aria-hidden="true">∙</span><LinkButton href="#learn" underline="interaction">Learn more</LinkButton></>
        : <LinkButton href="#upgrade" size={size === 'x-small' ? 'small' : 'medium'}>Upgrade</LinkButton>}
      onDismiss={fn()}>
      {size === 'large' ? 'Insert the alert description here. It would look better as two lines of text.' : `${status} · ${visualStyle}`}
    </Alert>))}</div>
}

export const MatrixSmall: Story = {
  name: 'Figma Matrix · Small',
  parameters: gallery,
  render: () => <Matrix size="small" />,
  play: async ({ canvasElement }) => {
    const heights = [...canvasElement.querySelectorAll('.ads-alert')].map(element => Math.round(element.getBoundingClientRect().height))
    await expect(heights).toEqual(heights.map(() => 36))
  },
}

export const MatrixXSmall: Story = {
  name: 'Figma Matrix · X-Small',
  parameters: gallery,
  render: () => <Matrix size="x-small" />,
  play: async ({ canvasElement }) => {
    const heights = [...canvasElement.querySelectorAll('.ads-alert')].map(element => Math.round(element.getBoundingClientRect().height))
    await expect(heights).toEqual(heights.map(() => 32))
  },
}

export const MatrixLarge: Story = {
  name: 'Figma Matrix · Large',
  parameters: gallery,
  render: () => <Matrix size="large" />,
}

export const ThemeSurfaces: Story = {
  name: 'Use readable colors in every theme',
  parameters: { ...gallery, docs: { description: { story: 'Filled alerts use darker shades (red-700, orange-800, green-800) so white text meets 4.5:1. Tinted styles follow the state tokens in both modes.' } } },
  render: () => <div className="alert-story-columns">{(['light', 'dark'] as const).map(mode =>
    <div key={mode} data-color-scope="" data-color-mode={mode} data-color-brand="blue" data-color-neutral="gray" className="alert-story-theme">
      {statuses.map(status => <Alert key={status} status={status} visualStyle="lighter">{`${mode} · ${status}`}</Alert>)}
      {statuses.map(status => <Alert key={`${status}-filled`} status={status} visualStyle="filled">{`${mode} · ${status} filled`}</Alert>)}
    </div>)}</div>,
}
