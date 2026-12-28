import type { ComponentType } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { Avatar, LinkButton, Rating, RatingBar, RatingInput } from '@joseebasanta/agentic-design-system'
import { getRatingBarIssues, getRatingInputIssues, getRatingIssues } from './Rating.contract'
import { ratingDefaults } from './Rating.defaults'
import { argTableFromDefaults } from '../../storybook/argTable'
import { ProductRating } from './examples'
import './Rating.stories.css'

const defaultTables = argTableFromDefaults(ratingDefaults)
const link = <LinkButton href="#reviews" appearance="neutral">18 reviews</LinkButton>

const meta = {
  title: 'Components/Rating/Rating',
  // Keeps the link short, and the same when a component moves to another folder.
  id: 'components-rating',
  component: Rating,
  // Status (stable | beta) and category, shown in the sidebar filter and index.json.
  tags: ['beta', 'forms'],
  parameters: { layout: 'padded' },
  args: {
    value: 4.5,
    children: '4.5 · 5.2K ratings',
    actions: link,
    symbol: ratingDefaults.symbol,
    orientation: ratingDefaults.orientation,
  },
  argTypes: {
    value: { control: { type: 'range', min: 0, max: 5, step: 0.1 } },
    children: { control: 'text' },
    actions: { control: false },
    symbol: { control: 'inline-radio', options: ['star', 'heart'], table: defaultTables.symbol },
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'], table: defaultTables.orientation },
    'aria-label': { control: 'text' },
  },
} satisfies Meta<typeof Rating>
export default meta
type Story = StoryObj<typeof meta>

const gallery = { controls: { disable: true } }

/** The rating of something, to the nearest half, with its text and a link. */
export const Playground: Story = { tags: ['!manifest'] }

/**
 * Write the number and how many people rated, because 5.0 from two people says little. Without
 * ratings, say so: zero stars look like a very bad product. Copy `examples/ProductRating.tsx`: it is
 * an example, not a package export.
 */
export const OfAProduct: Story = {
  name: 'Average of a product',
  parameters: gallery,
  render: () => <div className="rating-story-stack">
    <ProductRating average={4.5} count={5200} reviews={18} reviewsHref="#reviews" />
    <ProductRating average={0} count={0} reviews={0} reviewsHref="#reviews" />
  </div>,
  play: async ({ canvas }) => {
    await expect(canvas.getAllByRole('img')).toHaveLength(1)
    await expect(canvas.getByRole('img', { name: '4.5 out of 5' })).toBeVisible()
    await expect(canvas.getByText('4.5 · 5.2K ratings')).toBeVisible()
    await expect(canvas.getByRole('link', { name: '18 reviews' })).toBeVisible()
  },
}

/** Next to the person who wrote a review, only the number is enough. */
export const OfAReview: Story = {
  name: 'One review',
  parameters: gallery,
  render: () => <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--ads-spacing-12)' }}>
    <Avatar size={48} name="James Brown" />
    <div style={{ display: 'grid', gap: 'var(--ads-spacing-4)' }}>
      <span className="ads-type-label-sm">James Brown</span>
      <Rating value={4}>(4.0)</Rating>
    </div>
  </div>,
}

// Tests. Hidden from the sidebar, docs page and agent manifest; they still run in every check.

export const Matrix: Story = {
  name: 'Figma Matrix · symbols, halves and orientation',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="rating-story-matrix">
    {(['star', 'heart'] as const).map((symbol) => <div key={symbol} className="rating-story-stack">
      <Rating symbol={symbol} value={4.5} />
      <Rating symbol={symbol} value={4.5} orientation="vertical" actions={link}>4.5 · 5.2K ratings</Rating>
      <Rating symbol={symbol} value={4.5} actions={link}>4.5 · 5.2K ratings</Rating>
      {[0, 0.2, 0.3, 2.7, 2.8, 5].map((value) => <Rating key={value} symbol={symbol} value={value}>{value}</Rating>)}
    </div>)}
    <div dir="rtl" className="rating-story-stack"><Rating value={3.5} actions={link}>3.5</Rating></div>
    <div className="rating-story-narrow"><Rating value={3.5} actions={link}>3.5 · A very long text that needs more lines</Rating></div>
  </div>,
  play: async ({ canvasElement }) => {
    const ratings = [...canvasElement.querySelectorAll<HTMLElement>('.ads-rating')]
    const size = (element: Element) => { const { width, height } = element.getBoundingClientRect(); return [Math.round(width), Math.round(height)] }
    await expect(size(ratings[0].querySelector('.ads-rating__symbols')!)).toEqual([108, 20])
    await expect(size(ratings[1])[1]).toBe(48)
    await expect(size(ratings[2])[1]).toBe(20)
    const drawn = (rating: HTMLElement) => rating.querySelectorAll('.ads-rating-shape--full').length + rating.querySelectorAll('.ads-rating-shape--half').length / 2
    await expect(ratings.slice(3, 9).map(drawn)).toEqual([0, 0, 0.5, 2.5, 3, 5])
    await expect(ratings[4].querySelector('[role="img"]')).toHaveAttribute('aria-label', '0.2 out of 5')
    // The filled half is where the text starts.
    const cut = (rating: Element) => getComputedStyle(rating.querySelector('.ads-rating-shape--half > .ads-rating-shape__fill')!).clipPath
    await expect(cut(ratings[0])).toBe('inset(0px 50% 0px 0px)')
    await expect(cut(canvasElement.querySelector('[dir="rtl"]')!)).toBe('inset(0px 0px 0px 50%)')
    const [text, action] = [...ratings[2].querySelector('.ads-rating__text')!.children].map((part) => part.getBoundingClientRect())
    await expect(Math.abs(text.top + text.height / 2 - action.top - action.height / 2)).toBeLessThan(1)
    for (const rating of ratings) await expect(rating.scrollWidth).toBeLessThanOrEqual(rating.clientWidth)
  },
}

export const ThemeSurfaces: Story = {
  name: 'Follow the color mode and brand',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => <div className="rating-story-row">{(['light', 'dark'] as const).flatMap((mode) => (['blue', 'purple'] as const).map((brand) => (
    <div key={`${mode}-${brand}`} data-color-scope="" data-color-mode={mode} data-color-brand={brand} data-color-neutral="gray" className="rating-story-theme">
      <Rating value={3.5} actions={link}>3.5 · 80 ratings</Rating>
      <RatingInput label={`${mode} / ${brand}`} description="A sentence that helps." required error="Choose a rating." defaultValue={3} />
      <RatingInput aria-label={`Disabled ${mode} ${brand}`} symbol="heart" defaultValue={3} disabled />
      <RatingBar aria-label={`Emoji ${mode} ${brand}`} defaultValue={4} comment={{ label: 'Tell us why' }} />
      <RatingBar aria-label={`Number ${mode} ${brand}`} aria-describedby="scale" symbol="number" defaultValue={4} />
      <RatingBar aria-label={`Heart ${mode} ${brand}`} symbol="heart" defaultValue={2} />
      <RatingBar aria-label={`Disabled bar ${mode} ${brand}`} defaultValue={2} disabled comment={{ label: 'Tell us why' }} />
    </div>)))}<span id="scale" hidden>1 is bad and 5 is good.</span></div>,
}

export const Contract: Story = {
  name: 'Warn about mistakes',
  tags: ['test-only', '!manifest'],
  parameters: gallery,
  render: () => {
    const Untyped = Rating as unknown as ComponentType<Record<string, unknown>>
    const UntypedInput = RatingInput as unknown as ComponentType<Record<string, unknown>>
    return <div className="rating-story-stack">
      <Untyped value={9} symbol="moon" orientation="diagonal">Too much</Untyped>
      <Untyped value={undefined}>Nothing</Untyped>
      <UntypedInput label="Untyped" symbol="emoji" optionLabels={['Only one']} onChange={() => {}} comment={{ label: 'No' }} />
    </div>
  },
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole('img', { name: '5 out of 5' })).toBeVisible()
    await expect(canvas.getByRole('img', { name: '0 out of 5' })).toBeVisible()
    await expect(canvasElement.querySelectorAll('.ads-rating-shape--star')).toHaveLength(15)
    await expect(canvas.getByRole('radio', { name: 'Only one' })).toBeEnabled()
    await expect(canvas.getByRole('radio', { name: '5 out of 5' })).toBeEnabled()
    await expect(canvas.queryByRole('textbox')).toBeNull()

    await expect(getRatingIssues({ value: 4.5 })).toEqual([])
    await expect(getRatingIssues({ value: 9, symbol: 'moon', orientation: 'up', onClick: () => {} })).toHaveLength(4)
    await expect(getRatingInputIssues({ label: 'Your rating', value: null, onValueChange: () => {} })).toEqual([])
    await expect(getRatingInputIssues({ value: 4.5, defaultValue: 3, error: '', required: true, sublabel: '(Optional)', symbol: 'emoji', comment: {} })).toHaveLength(8)
    await expect(getRatingBarIssues({ label: 'Mood', comment: { label: 'Why' } })).toEqual([])
    await expect(getRatingBarIssues({ label: 'Scale', symbol: 'number', comment: {} })).toHaveLength(2)
    await expect(getRatingBarIssues({ label: 'Scale', symbol: 'number', description: '1 is bad.' })).toEqual([])
  },
}
