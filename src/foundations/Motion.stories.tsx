import { useEffect, useState, useSyncExternalStore } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, waitFor } from 'storybook/test'
import { Dissolve } from '../motion'
import { motionDurations, motionEasing, motionImplementation, motionPattern } from '../tokens/motion'
import type { MotionSpeed } from '../tokens/motion'
import './motion-docs.css'

const preferenceQuery = '(prefers-reduced-motion: reduce)'
function subscribePreference(callback: () => void) {
  const query = window.matchMedia(preferenceQuery)
  query.addEventListener('change', callback)
  return () => query.removeEventListener('change', callback)
}
const readPreference = () => window.matchMedia(preferenceQuery).matches
const serverPreference = () => false

function Layers({ active, speed }: { active: boolean; speed: MotionSpeed }) {
  return <Dissolve active={active} speed={speed}
    from={<span className="motion-docs__surface">Ready</span>}
    to={<span className="motion-docs__surface motion-docs__surface--active">Active</span>} />
}

function Replay({ speed }: { speed: MotionSpeed }) {
  const [active, setActive] = useState(false)
  useEffect(() => {
    let secondFrame = 0
    // Paint the initial state before requesting the final state. Remounting replays it.
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => setActive(true))
    })
    return () => { cancelAnimationFrame(firstFrame); cancelAnimationFrame(secondFrame) }
  }, [])
  return <Layers active={active} speed={speed} />
}

function Specimen({ token }: { token: typeof motionDurations[number] }) {
  const [replay, setReplay] = useState(0)
  return (
    <article className="motion-docs__card" data-motion-speed={token.key}>
      <h3 className="ads-type-label-md">{token.name} · {token.value}</h3>
      <code>{token.css}</code>
      <p>{motionPattern.name} · {motionEasing.name}</p>
      <div className="motion-docs__stage" data-replay-preview="">
        {replay ? <Replay key={replay} speed={token.key} /> : <Layers active={false} speed={token.key} />}
      </div>
      <button type="button" onClick={() => setReplay((value) => value + 1)}>Replay {token.name}</button>
      <p role="status" className="motion-docs__status">{replay ? `Active requested · replay ${replay}` : 'Ready · waiting for replay'}</p>
      <p>Trigger · activate Replay with Enter, Space, or a pointer.<br />Initial · Ready. Final · Active.</p>
    </article>
  )
}

function MotionGallery() {
  const [appearance, setAppearance] = useState('light')
  const reduced = useSyncExternalStore(subscribePreference, readPreference, serverPreference)
  return (
    <div className="motion-docs" data-color-scope="" data-color-mode={appearance}>
      <label>Appearance <select value={appearance} onChange={(event) => setAppearance(event.target.value)}>
        <option value="light">Light</option><option value="dark">Dark</option>
      </select></label>
      <p role="status" data-motion-preference="">System preference · {reduced ? 'reduced motion, immediate state change' : 'no motion preference, dissolve enabled'}.</p>
      <table>
        <caption>Shared product tokens, identical in Light and Dark</caption>
        <thead><tr><th scope="col">Style</th><th scope="col">Duration token</th><th scope="col">Resolved value</th><th scope="col">Figma action / type</th></tr></thead>
        <tbody>{motionDurations.map((token) => <tr key={token.key}>
          <th scope="row">{token.name}</th><td><code>{token.css}</code></td><td>{token.value}</td>
          <td>{motionPattern.trigger} / {motionPattern.name} / {motionEasing.name}</td>
        </tr>)}</tbody>
      </table>
      <p><code>{motionEasing.css}</code> · <code>{motionEasing.value}</code>. Browser mapping of the Ease Out label.</p>
      <p>Delay · {motionImplementation.delayMilliseconds} ms added by the implementation. Figma specifies no delay or spring parameters.</p>
      <div className="motion-docs__grid">{motionDurations.map((token) => <Specimen key={token.key} token={token} />)}</div>
    </div>
  )
}

function HoverAndFocusDemo() {
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [selected, setSelected] = useState(false)
  const active = selected || hovered || focused
  return (
    <div className="motion-docs" data-color-scope="">
      <p>Trigger · hover or focus the button. Enter or Space toggles the persistent state. Leaving hover and focus returns to Ready when the button is unselected.</p>
      <button type="button" className="motion-docs__interactive" aria-pressed={selected}
        onPointerEnter={(event) => { if (event.pointerType !== 'touch') setHovered(true) }}
        onPointerLeave={() => setHovered(false)} onPointerCancel={() => setHovered(false)}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} onClick={() => setSelected((value) => !value)}>
        <Layers active={active} speed="normal" />
        <span>Toggle highlighted state</span>
      </button>
      <p role="status">Visual state · {active ? 'Active' : 'Ready'}. Persistent selection · {selected ? 'on' : 'off'}.</p>
      <p>Initial · Ready. Final while hovered, focused, or selected · Active.</p>
      <p>Tokens · <code>--ads-motion-duration-normal</code> (300 ms) and <code>{motionEasing.css}</code>. No added delay.</p>
    </div>
  )
}

// Foundations document tokens, not components: keep them out of the components manifest.
const meta = { title: 'Foundations/Motion', tags: ['!manifest'], parameters: { layout: 'padded' } } satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

export const Speeds: Story = {
  render: () => <MotionGallery />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    await expect(canvasElement.querySelectorAll('[data-motion-speed]')).toHaveLength(motionDurations.length)
    for (const token of motionDurations) {
      const button = canvas.getByRole('button', { name: `Replay ${token.name}` })
      button.focus()
      await userEvent.keyboard('{Enter}')
      await waitFor(() => expect(button.parentElement!.querySelector('[data-active]')).toHaveAttribute('data-active', 'true'))
      await userEvent.keyboard(' ')
      await waitFor(() => expect(button.parentElement).toHaveTextContent('replay 2'))
    }
  },
}

export const HoverAndFocus: Story = {
  render: () => <HoverAndFocusDemo />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    const button = canvas.getByRole('button', { name: 'Toggle highlighted state' })
    const visual = canvasElement.querySelector('[data-active]')!
    await userEvent.tab()
    await expect(button).toHaveFocus()
    await expect(visual).toHaveAttribute('data-active', 'true')
    await userEvent.keyboard('{Enter}')
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await userEvent.keyboard(' ')
    await expect(button).toHaveAttribute('aria-pressed', 'false')
    await userEvent.tab()
    await expect(visual).toHaveAttribute('data-active', 'false')
    await userEvent.hover(button)
    await expect(visual).toHaveAttribute('data-active', 'true')
    await userEvent.unhover(button)
    await expect(visual).toHaveAttribute('data-active', 'false')
  },
}
