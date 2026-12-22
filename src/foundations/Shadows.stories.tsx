import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'
import { colorProvenance, colorTokensByKey, formatColor, resolveColor } from '../tokens/colors'
import type { ColorModes } from '../tokens/colors'
import { resolveShadow, shadowProvenance, shadowTokens } from '../tokens/shadows'
import type { ShadowToken } from '../tokens/shadows'
import './shadows-docs.css'

const modeAxes = Object.entries(colorProvenance.collections).filter(([, collection]) => collection.attribute)
const figmaLink = (node: string) =>
  `https://www.figma.com/design/${shadowProvenance.fileKey}/Agentic-Design-System--1.1-?node-id=${node.replace(':', '-')}`

function ShadowSample({ token, modes, backdrop }: { token: ShadowToken; modes: ColorModes; backdrop: string }) {
  return (
    <article className="shadow-docs__item">
      <h3>{token.name}</h3>
      <code>{token.css}</code>
      <p>{token.role ?? 'Figma defines the size name without a specific elevation role.'}</p>
      <div className="shadow-docs__stage" style={{ backgroundColor: `var(${backdrop})` }}>
        <div
          className="shadow-docs__surface"
          data-shadow={token.name}
          aria-hidden="true"
          style={{
            boxShadow: `var(${token.css})`,
            backgroundColor: `var(${token.surface.css})`,
            backgroundImage: token.surface.gradient ? 'linear-gradient(to bottom, rgb(255 255 255 / 16%), transparent)' : undefined,
          }}
        />
      </div>
      <p>Surface <code>{token.surface.name}</code>{token.surface.gradient && ' with a 16% white gradient'}.</p>
      {token.node && <p><a href={figmaLink(token.node)}>Figma sample</a></p>}
      <details>
        <summary>CSS value and {token.effects.length} layers</summary>
        <pre><code>{token.value}</code></pre>
        <p>Resolved for the selected modes</p>
        <pre><code data-resolved-shadow={token.name}>{resolveShadow(token, modes)}</code></pre>
        <div className="shadow-docs__table">
          <table>
            <caption>Original Figma array order, painted bottom-to-top</caption>
            <thead><tr>
              <th scope="col">Layer</th><th scope="col">Type</th><th scope="col">X / Y</th>
              <th scope="col">Blur</th><th scope="col">Spread</th><th scope="col">Color and opacity</th>
            </tr></thead>
            <tbody>{token.effects.map((effect, index) => {
              const reference = effect.colorToken && colorTokensByKey.get(effect.colorToken)
              const value = reference ? resolveColor(reference, modes).value : {
                colorSpace: 'srgb' as const,
                components: [effect.color.r, effect.color.g, effect.color.b] as const,
                alpha: effect.color.a,
              }
              return (
                <tr key={index}>
                  <th scope="row">{index + 1}</th>
                  <td>{effect.type === 'INNER_SHADOW' ? 'Inset' : 'Outset'}</td>
                  <td>{effect.offset.x} / {effect.offset.y} px</td>
                  <td>{effect.radius} px</td><td>{effect.spread} px</td>
                  <td>{formatColor(value)}{reference && <small>{reference.name}</small>}</td>
                </tr>
              )
            })}</tbody>
          </table>
        </div>
      </details>
    </article>
  )
}

function ShadowComparison() {
  const [modes, setModes] = useState<ColorModes>({})
  const [backdrop, setBackdrop] = useState('--ads-color-bg-soft-200')
  const attributes = Object.fromEntries(modeAxes.map(([key, collection]) => [
    collection.attribute,
    collection.modes.find((mode) => mode.id === (modes[key] ?? collection.default))!.key,
  ]))
  return (
    <div className="shadow-docs" data-color-scope="" {...attributes}>
      <fieldset className="shadow-docs__controls">
        <legend>Product theme</legend>
        {modeAxes.map(([key, collection]) => (
          <label key={key}>{collection.label}
            <select value={modes[key] ?? collection.default} onChange={(event) => {
              const value = event.target.value
              setModes((previous) => ({ ...previous, [key]: value }))
            }}>
              {collection.modes.map((mode) => <option key={mode.id} value={mode.id}>{mode.name}</option>)}
            </select>
          </label>
        ))}
        <label>Backdrop
          <select value={backdrop} onChange={(event) => setBackdrop(event.target.value)}>
            <option value="--ads-color-bg-soft-200">Figma sample · bg/soft-200</option>
            <option value="--ads-color-bg-white-0">Guidelines · bg/white-0</option>
          </select>
        </label>
      </fieldset>
      <p>The default preview uses Figma's gray sample backdrop. The alternate main surface follows the white background guidance. Theme controls update the actual semantic surfaces and color bindings.</p>
      {[false, true].map((component) => (
        <section key={String(component)}>
          <h2>{component ? 'Component styles' : 'Foundation styles'}</h2>
          <div className="shadow-docs__grid">
            {shadowTokens.filter((token) => (token.role !== null) === component).map((token) =>
              <ShadowSample key={token.id} token={token} modes={modes} backdrop={backdrop} />)}
          </div>
        </section>
      ))}
    </div>
  )
}

// Foundations document tokens, not components: keep them out of the components manifest.
const meta = { title: 'Foundations/Shadows', tags: ['!manifest'], parameters: { layout: 'padded' } } satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

export const Comparison: Story = {
  render: () => <ShadowComparison />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const focus = canvasElement.querySelector<HTMLElement>('[data-shadow="components/buttons/primary-focus"]')!
    const regular = canvasElement.querySelector<HTMLElement>('[data-shadow="regular-shadow/medium"]')!
    const custom = canvasElement.querySelector<HTMLElement>('[data-shadow="custom-shadows/large"]')!
    const first = getComputedStyle(focus).boxShadow
    const fixed = getComputedStyle(regular).boxShadow
    await expect(getComputedStyle(custom).boxShadow).toContain('inset')
    await expect(canvasElement.querySelectorAll('[data-shadow]')).toHaveLength(15)
    try {
      await userEvent.selectOptions(canvas.getByLabelText('Brand'), '121:0')
      await expect(getComputedStyle(focus).boxShadow).not.toBe(first)
      const purple = getComputedStyle(focus).boxShadow
      await userEvent.selectOptions(canvas.getByLabelText('Appearance'), '109:1')
      await expect(getComputedStyle(focus).boxShadow).not.toBe(purple)
      await expect(getComputedStyle(regular).boxShadow).toBe(fixed)
      await userEvent.selectOptions(canvas.getByLabelText('Neutral palette'), '164602:1')
      await expect(getComputedStyle(focus).backgroundColor).not.toBe('rgb(255, 255, 255)')
    } finally {
      await userEvent.selectOptions(canvas.getByLabelText('Appearance'), '109:0')
      await userEvent.selectOptions(canvas.getByLabelText('Brand'), '113:0')
      await userEvent.selectOptions(canvas.getByLabelText('Neutral palette'), '164602:0')
    }
  },
}
