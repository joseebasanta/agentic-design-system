import { useState } from 'react'
import type { Meta, StoryObj, StoryContext } from '@storybook/react-vite'
import { expect, fn } from 'storybook/test'
import { Banner, Button, LinkButton } from '@joseebasanta/agentic-design-system'
import type { BannerProps, BannerStatus, BannerVisualStyle } from '@joseebasanta/agentic-design-system'
import { bannerDefaults } from './Banner.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { ConnectionBanner, FeatureNews } from './examples'
import './Banner.stories.css'

const defaultTables = argTableFromDefaults(bannerDefaults)

const meta = {
  title: 'Components/Banner',
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'feedback'],
  component: Banner,
  parameters: { layout: 'fullscreen' },
  args: {
    title: 'Planned maintenance',
    children: 'Sunday, 02:00 to 04:00 UTC.',
    status: bannerDefaults.status,
    visualStyle: bannerDefaults.visualStyle,
    align: bannerDefaults.align,
    inset: bannerDefaults.inset,
    hideIcon: bannerDefaults.hideIcon,
    announce: bannerDefaults.announce,
    dismissLabel: bannerDefaults.dismissLabel,
  },
  argTypes: {
    title: { control: 'text' },
    children: { control: 'text' },
    status: { control: 'select', options: ['error', 'warning', 'success', 'information', 'feature'], table: defaultTables.status },
    visualStyle: { control: 'select', options: ['filled', 'light', 'lighter', 'stroke'], table: defaultTables.visualStyle },
    align: { control: 'inline-radio', options: ['center', 'start'], table: defaultTables.align },
    inset: { control: 'boolean', table: defaultTables.inset },
    hideIcon: { control: 'boolean', table: defaultTables.hideIcon },
    announce: { control: 'boolean', table: defaultTables.announce },
    dismissLabel: { control: 'text', table: defaultTables.dismissLabel },
    statusLabel: { control: 'text', table: defaultTables.none },
    actions: { control: false },
    onDismiss: { control: false },
    icon: { control: false },
  },
} satisfies Meta<BannerProps>
export default meta
type Story = StoryObj<BannerProps>

const gallery = { layout: 'fullscreen', controls: { disable: true } }

/** Try every status, style and alignment. */
export const Playground: Story = {
  tags: ['!manifest'],
  render: (args) => <Banner {...args} onDismiss={fn()} />,
}

/**
 * Say what is wrong, what it means for people, and where to follow it. No close button while the
 * problem is still there.
 */
export const ServiceProblem: Story = {
  name: 'Report a service problem',
  parameters: gallery,
  render: () => (
    <Banner status="error" title="Payments are not working"
      actions={<LinkButton href="#status">See status</LinkButton>}>
      No one was charged. We are fixing it.
    </Banner>
  ),
  play: async ({ canvas }: StoryContext<BannerProps>) => {
    const banner = canvas.getByRole('region', { name: 'Payments are not working' })
    await expect(banner).toHaveTextContent('No one was charged.')
    await expect(canvas.getByRole('img', { name: 'Error' })).toBeVisible()
    await expect(canvas.getByRole('link', { name: 'See status' })).toHaveAttribute('href', '#status')
    await expect(canvas.queryByRole('alert')).toBeNull()
    await expect(canvas.queryByRole('button')).toBeNull()
  },
}

/**
 * News people can close, inside a page frame (`inset`). You remove the banner, remember that, and
 * move focus. Copy `examples/FeatureNews.tsx`: it is an example, not a package export.
 */
export const DismissibleNews: Story = {
  name: 'Share news people can close',
  parameters: { ...gallery, layout: 'padded' },
  render: () => <FeatureNews />,
  play: async ({ canvas, userEvent }: StoryContext<BannerProps>) => {
    await expect(canvas.getByRole('region', { name: 'New: payroll insights' })).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Dismiss payroll insights news' }))
    await expect(canvas.queryByRole('region')).toBeNull()
    await expect(canvas.getByRole('heading', { name: 'Payroll' })).toHaveFocus()
  },
}

function ConnectionDemo() {
  const [online, setOnline] = useState(true)
  return (
    <div className="banner-story-page">
      <ConnectionBanner online={online} />
      <div>
        <Button appearance="neutral" visualStyle="stroke" onClick={() => setOnline(!online)}>
          {online ? 'Lose the connection' : 'Connect again'}
        </Button>
      </div>
    </div>
  )
}

/**
 * Use `announce` when the banner appears while someone is working. It leaves when the problem does.
 * Copy `examples/ConnectionBanner.tsx`: it is an example, not a package export.
 */
export const LostConnection: Story = {
  name: 'Tell people they are offline',
  parameters: gallery,
  render: () => <ConnectionDemo />,
  play: async ({ canvas, userEvent }: StoryContext<BannerProps>) => {
    await expect(canvas.queryByRole('alert')).toBeNull()
    await userEvent.click(canvas.getByRole('button', { name: 'Lose the connection' }))
    await expect(canvas.getByRole('alert')).toHaveTextContent('You are offline')
    await expect(canvas.getByRole('region', { name: 'You are offline' })).toBeVisible()
    await userEvent.click(canvas.getByRole('button', { name: 'Connect again' }))
    await expect(canvas.queryByRole('alert')).toBeNull()
    await userEvent.click(canvas.getByRole('button', { name: 'Lose the connection' }))
  },
}

// Tests and Figma matrices. Hidden from the sidebar, docs page and agent manifest;
// they still run in every check. Turn on the test-only tag in the sidebar filter to see them.

const statuses: BannerStatus[] = ['error', 'warning', 'success', 'information', 'feature']
const styles: BannerVisualStyle[] = ['filled', 'light', 'lighter', 'stroke']
const upgrade = <LinkButton href="#upgrade">Upgrade</LinkButton>

export const StyleMatrix: Story = {
  name: 'Figma Matrix · statuses and styles',
  tags: ['test-only', '!manifest'],
  parameters: { ...gallery, layout: 'padded' },
  render: () => <div className="banner-story-matrix">{styles.flatMap(visualStyle => statuses.map(status =>
    <Banner key={`${status}-${visualStyle}`} status={status} visualStyle={visualStyle} title={`Title for ${status}, ${visualStyle}`}
      actions={upgrade} dismissLabel={`Dismiss ${status} ${visualStyle}`} onDismiss={fn()}>
      Insert your description here.
    </Banner>))}</div>,
  play: async ({ canvasElement }) => {
    // Figma: 44 px high, icon 20 px and 12 px from the text, close icon 12 px from the edge.
    for (const banner of canvasElement.querySelectorAll('.ads-banner')) {
      const box = banner.getBoundingClientRect()
      const icon = banner.querySelector('.ads-banner__icon')!.getBoundingClientRect()
      const body = banner.querySelector('.ads-banner__body')!.getBoundingClientRect()
      const close = banner.querySelector('.ads-banner__dismiss .ads-icon')!.getBoundingClientRect()
      await expect(box.height).toBe(44)
      await expect([icon.width, Math.round(body.left - icon.right), icon.top - box.top]).toEqual([20, 12, 12])
      await expect([box.right - close.right, close.top - box.top]).toEqual([12, 12])
    }
  },
}

/** Every optional part on and off, both alignments, inset corners and a narrow screen. */
export const PartsMatrix: Story = {
  name: 'Parts, alignment and narrow widths',
  tags: ['test-only', '!manifest'],
  parameters: { ...gallery, layout: 'padded' },
  render: () => <div className="banner-story-widths">
    <Banner style={{ inlineSize: 868 }} title="Centered" />
    <Banner style={{ inlineSize: 868 }} aria-label="Message only">Message only, without a title.</Banner>
    <Banner style={{ inlineSize: 868 }} align="start" title="Start" onDismiss={fn()} dismissLabel="Dismiss start">Aligned to the start.</Banner>
    <Banner style={{ inlineSize: 868 }} hideIcon status="success" title="No icon">The status is still read.</Banner>
    <Banner style={{ inlineSize: 868 }} inset status="feature" icon="flashlight-fill" title="Another icon">Only for features.</Banner>
    <Banner style={{ inlineSize: 868 }} inset visualStyle="stroke" title="Inset stroke" actions={upgrade}>Outlined on every side.</Banner>
    <div style={{ inlineSize: 360 }}>
      <Banner status="error" title="Narrow" actions={<LinkButton href="#support">Contact support</LinkButton>}
        onDismiss={fn()} dismissLabel="Dismiss narrow">
        A longer message wraps to more lines, and the action moves below it.
      </Banner>
    </div>
    <div dir="rtl"><Banner style={{ inlineSize: 868 }} align="start" status="warning" title="Right to left" onDismiss={fn()} dismissLabel="Dismiss right to left">Mirrored.</Banner></div>
  </div>,
  play: async ({ canvas }: StoryContext<BannerProps>) => {
    const narrow = canvas.getByRole('region', { name: 'Narrow' })
    const link = canvas.getByRole('link', { name: 'Contact support' }).getBoundingClientRect()
    await expect(link.top).toBeGreaterThanOrEqual(narrow.querySelector('.ads-banner__message')!.getBoundingClientRect().bottom)
    await expect(narrow.scrollWidth).toBe(narrow.clientWidth)
    // The space at the sides shrinks from 48 px with the screen.
    await expect(parseFloat(getComputedStyle(narrow).paddingInlineStart)).toBeCloseTo(21.6, 1)
    await expect(canvas.getByRole('region', { name: 'No icon' })).toHaveTextContent('Success: No icon')
    const start = canvas.getByRole('region', { name: 'Start' }).getBoundingClientRect()
    const icon = canvas.getByRole('region', { name: 'Start' }).querySelector('.ads-banner__icon')!.getBoundingClientRect()
    await expect(icon.left - start.left).toBe(48)
  },
}

/** Filled uses darker shades than Figma so white text meets 4.5:1. Tints follow the state tokens. */
export const ThemeSurfaces: Story = {
  name: 'Use readable colors in every theme',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="banner-story-themes">{(['gray', 'slate'] as const).flatMap(neutral => (['light', 'dark'] as const).map(mode =>
    <div key={`${neutral}-${mode}`} data-color-scope="" data-color-mode={mode} data-color-brand="blue" data-color-neutral={neutral} className="banner-story-theme">
      {(neutral === 'gray' ? ['error', 'warning', 'success', 'information'] as const : ['feature'] as const).flatMap(status => (neutral === 'gray' ? ['filled', 'light'] as const : styles).map(visualStyle =>
        <Banner key={`${status}-${visualStyle}`} status={status} visualStyle={visualStyle} title={`${mode} ${status}`} aria-label={`${neutral} ${mode} ${status} ${visualStyle}`}
          actions={upgrade} dismissLabel={`Dismiss ${neutral} ${mode} ${status} ${visualStyle}`} onDismiss={fn()}>
          {`${neutral} · ${visualStyle}`}
        </Banner>))}
    </div>))}</div>,
}
