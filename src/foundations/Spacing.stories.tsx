import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { spacingProvenance, spacingTokens } from '../tokens/spacing'
import type { SpacingName } from '../tokens/spacing'
import './spacing-docs.css'

function SpacingScale() {
  return (
    <div className="spacing-docs" data-color-scope="">
      <p>{spacingProvenance.collection.name} · Mode 1 · {spacingTokens.length} variables. Bars show each value at actual size.</p>
      <div className="spacing-docs__table">
        <table>
          <caption>Spacing scale from Figma</caption>
          <thead><tr><th scope="col">Token</th><th scope="col">Value</th><th scope="col">CSS custom property</th><th scope="col">Size</th></tr></thead>
          <tbody>{spacingTokens.map((token) => <tr key={token.id}>
            <th scope="row"><code>{token.name}</code></th>
            <td>{token.pixels} px</td><td><code>{token.css}</code></td>
            <td><div className="spacing-docs__track" aria-hidden="true">
              <span className="spacing-docs__bar" data-spacing-token={token.name} style={{ width: `var(${token.css})` }} />
            </div></td>
          </tr>)}</tbody>
        </table>
      </div>
      <p>Zero removes the space, so its bar has no width. The collection has one mode; values stay the same across color themes.</p>
    </div>
  )
}

function SpacingPlayground() {
  const [gap, setGap] = useState<SpacingName>('spacing-8')
  const [padding, setPadding] = useState<SpacingName>('spacing-16')
  const [direction, setDirection] = useState<'row' | 'column'>('row')
  return (
    <div className="spacing-docs" data-color-scope="">
      <div className="spacing-docs__controls">
        <label>Gap <select value={gap} onChange={(event) => setGap(event.target.value as SpacingName)}>
          {spacingTokens.map((token) => <option key={token.id} value={token.name}>{token.name} · {token.pixels} px</option>)}
        </select></label>
        <label>Padding <select value={padding} onChange={(event) => setPadding(event.target.value as SpacingName)}>
          {spacingTokens.map((token) => <option key={token.id} value={token.name}>{token.name} · {token.pixels} px</option>)}
        </select></label>
        <label>Direction <select value={direction} onChange={(event) => setDirection(event.target.value as 'row' | 'column')}>
          <option value="row">Horizontal</option><option value="column">Vertical</option>
        </select></label>
      </div>
      <div className="spacing-docs__stage">
        <div className="spacing-docs__layout" data-spacing-layout="" style={{ gap: `var(--ads-${gap})`, padding: `var(--ads-${padding})`, flexDirection: direction }}>
          {[1, 2, 3].map((item) => <span className="spacing-docs__item" key={item}>{item}</span>)}
        </div>
      </div>
      <p>Numbered blocks are content. The tinted area reveals padding around the content and gaps between items.</p>
      <pre className="spacing-docs__code"><code>{`display: flex;\nflex-direction: ${direction};\ngap: var(--ads-${gap});\npadding: var(--ads-${padding});`}</code></pre>
      <p>These examples demonstrate the shared scale. Choose spacing for the component and layout you are building.</p>
    </div>
  )
}

// Foundations document tokens, not components: keep them out of the components manifest.
const meta = { title: 'Foundations/Spacing', tags: ['!manifest'], parameters: { layout: 'padded' } } satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

export const Scale: Story = { render: () => <SpacingScale /> }
export const Playground: Story = { render: () => <SpacingPlayground /> }
