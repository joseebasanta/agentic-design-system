import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { radiusAssignments, radiusCornerExamples, radiusProvenance, radiusStyle, radiusTokens } from '../tokens/radius'
import type { RadiusCorners } from '../tokens/radius'
import './radius-docs.css'

type Specimen = typeof radiusAssignments[number] | typeof radiusCornerExamples[number]
const cornerKeys = ['topLeft', 'topRight', 'bottomRight', 'bottomLeft'] as const
const cssProperties = ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius'] as const
const figmaLink = (id: string) => `https://www.figma.com/design/${radiusProvenance.fileKey}/Agentic-Design-System--1.1-?node-id=${id.replace(':', '-')}`
const tokensFor = (sample: Specimen): RadiusCorners => ({
  topLeft: sample.corners.topLeft.token, topRight: sample.corners.topRight.token,
  bottomRight: sample.corners.bottomRight.token, bottomLeft: sample.corners.bottomLeft.token,
})

function Shape({ sample }: { sample: Specimen }) {
  return <div aria-hidden="true" data-radius-example={sample.id} className="radius-docs__shape"
    style={{ width: sample.width, height: sample.height, ...radiusStyle(tokensFor(sample)) }} />
}

function TokenCatalog() {
  const [appearance, setAppearance] = useState('light')
  return (
    <div className="radius-docs" data-color-scope="" data-color-mode={appearance}>
      <label>Appearance <select value={appearance} onChange={(event) => setAppearance(event.target.value)}>
        <option value="light">Light</option><option value="dark">Dark</option>
      </select></label>
      <p>Radius collection · {radiusProvenance.collection.name} · {radiusProvenance.collection.modes[0].name}. Geometry is identical across color themes.</p>
      <p>All samples use 205 × 200 px, matching the overview surface dimensions. The source overview illustrates radii 4–24; this comparison extends that size to the complete variable scale.</p>
      <div className="radius-docs__grid">{radiusTokens.map((token) => {
        const uses = radiusAssignments.filter((sample) => sample.corners.topLeft.token === token.name)
        return <article key={token.id} className="radius-docs__card">
          <h3>{token.name} · {token.resolved[radiusProvenance.collection.defaultModeId]} px</h3>
          <code>{token.css}</code>
          <div className="radius-docs__stage">
            <div aria-hidden="true" data-radius-token={token.name} className="radius-docs__shape"
              style={{ width: 205, height: 200, ...radiusStyle(token.name) }} />
          </div>
          <p>{uses.length ? `Observed uses · ${uses.map((sample) => sample.label).join(', ')}.` : 'Scale option. The radius guide gives no component-specific assignment for this value.'}</p>
          <p>Variable · <code>{token.id}</code>. Alias · {typeof token.values['118:0'] === 'number' ? 'none' : 'variable reference'}.</p>
        </article>
      })}</div>
    </div>
  )
}

function CornerTable() {
  const [direction, setDirection] = useState('ltr')
  return (
    <div className="radius-docs" data-color-scope="">
      <label>Layout direction <select value={direction} onChange={(event) => setDirection(event.target.value)}>
        <option value="ltr">Left to right</option><option value="rtl">Right to left</option>
      </select></label>
      <p>These are Figma's 148 × 40 px corner illustrations. The full row rounds both left corners. Values below follow physical TL → TR → BR → BL order and stay in those positions in RTL.</p>
      <div className="radius-docs__table" dir={direction}>
        <table>
          <caption>Source corner specimens · zero corner smoothing</caption>
          <thead><tr><th scope="col">Name</th><th scope="col">Corner values in px · TL / TR / BR / BL</th><th scope="col">Shipped geometry</th><th scope="col">Source</th></tr></thead>
          <tbody>{radiusCornerExamples.map((sample) => <tr key={sample.id}>
            <th scope="row">{sample.label}</th>
            <td><code dir="ltr">{cornerKeys.map((key) => sample.corners[key].value).join(' / ')}</code></td>
            <td><Shape sample={sample} /></td><td><a href={figmaLink(sample.id)}>Figma specimen</a></td>
          </tr>)}</tbody>
        </table>
      </div>
      <p>The source rectangles use unbound numeric values. These samples reference their matching shared tokens while retaining each original value and its unbound provenance.</p>
    </div>
  )
}

function AssignmentGallery() {
  return (
    <div className="radius-docs" data-color-scope="">
      <p>Shape specimens at verified component dimensions. These illustrate geometry; the original component artwork and behavior are outside this foundation.</p>
      <div className="radius-docs__grid">{radiusAssignments.map((sample) => <article key={sample.id} className="radius-docs__card">
        <h3>{sample.label}</h3>
        <div className="radius-docs__stage"><Shape sample={sample} /></div>
        <p>{sample.width} × {sample.height} px · {sample.kind === 'circle' ? 'Circle' : sample.kind === 'pill' ? 'Pill' : 'Rounded rectangle'}.</p>
        <p>All corners · <code>{sample.corners.topLeft.token}</code> · {sample.corners.topLeft.value} px.</p>
        <p>All four source corners bind to <code>{sample.corners.topLeft.variable!.id}</code>.</p>
        <a href={figmaLink(sample.id)}>Figma component variant</a>
      </article>)}</div>
    </div>
  )
}

function checkCorners(element: HTMLElement, values: readonly number[]) {
  const css = getComputedStyle(element)
  return Promise.all(cssProperties.map((property, index) => expect(css[property]).toBe(`${values[index]}px`)))
}

// Foundations document tokens, not components: keep them out of the components manifest.
const meta = { title: 'Foundations/Corner Radius', tags: ['!manifest'], parameters: { layout: 'padded' } } satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

export const Scale: Story = {
  render: () => <TokenCatalog />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    for (const token of radiusTokens) {
      const shape = canvasElement.querySelector<HTMLElement>(`[data-radius-token="${token.name}"]`)!
      await checkCorners(shape, Array(4).fill(token.resolved[radiusProvenance.collection.defaultModeId]))
      await expect(shape.getBoundingClientRect().width).toBe(205)
      await expect(shape.getBoundingClientRect().height).toBe(200)
    }
    const shape = canvasElement.querySelector<HTMLElement>('[data-radius-token="radius-12"]')!
    const background = getComputedStyle(shape).backgroundColor
    try {
      await userEvent.selectOptions(canvas.getByLabelText('Appearance'), 'dark')
      await expect(getComputedStyle(shape).backgroundColor).not.toBe(background)
      await checkCorners(shape, [12, 12, 12, 12])
    } finally { await userEvent.selectOptions(canvas.getByLabelText('Appearance'), 'light') }
  },
}

export const SourceCorners: Story = {
  render: () => <CornerTable />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    try {
      for (const direction of ['ltr', 'rtl']) {
        await userEvent.selectOptions(canvas.getByLabelText('Layout direction'), direction)
        for (const sample of radiusCornerExamples) {
          const shape = canvasElement.querySelector<HTMLElement>(`[data-radius-example="${sample.id}"]`)!
          await checkCorners(shape, cornerKeys.map((key) => sample.corners[key].value))
          shape.scrollIntoView({ block: 'center' })
          const box = shape.getBoundingClientRect()
          const points = [[box.x + 0.5, box.y + 0.5], [box.right - 0.5, box.y + 0.5],
            [box.right - 0.5, box.bottom - 0.5], [box.x + 0.5, box.bottom - 0.5]]
          for (const [index, key] of cornerKeys.entries()) {
            const hit = document.elementFromPoint(points[index][0], points[index][1])
            if (sample.corners[key].value === 0) await expect(hit, `${sample.label} ${key} ${direction}`).toBe(shape)
            // Small 2/4px curves use the exact computed-value check above; sample larger cutouts here.
            else if (sample.corners[key].value >= 6) await expect(hit, `${sample.label} ${key} ${direction}`).not.toBe(shape)
          }
        }
      }
    } finally { await userEvent.selectOptions(canvas.getByLabelText('Layout direction'), 'ltr') }
  },
}

export const ComponentShapes: Story = {
  render: () => <AssignmentGallery />,
  play: async ({ canvasElement }) => {
    for (const sample of radiusAssignments) {
      const shape = canvasElement.querySelector<HTMLElement>(`[data-radius-example="${sample.id}"]`)!
      await checkCorners(shape, cornerKeys.map((key) => sample.corners[key].value))
      shape.scrollIntoView({ block: 'center' })
      const box = shape.getBoundingClientRect()
      await expect(box.width).toBe(sample.width)
      await expect(box.height).toBe(sample.height)
      if (sample.kind !== 'component') {
        // Hit testing follows the rendered border curve, unlike computed radii (which retain 999px).
        await expect(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)).toBe(shape)
        await expect(document.elementFromPoint(box.x + 0.5, box.y + 0.5)).not.toBe(shape)
        await expect(document.elementFromPoint(box.right - 0.5, box.bottom - 0.5)).not.toBe(shape)
        await expect(document.elementFromPoint(box.x + 1, box.y + box.height / 2)).toBe(shape)
      }
    }
  },
}
