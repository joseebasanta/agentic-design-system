import { colorTokens, resolveColor } from './colors'
import type { ColorModes } from './colors'
import { shadowTokens } from './shadows.generated'

export { shadowTokens, shadowProvenance } from './shadows.generated'
export type ShadowToken = typeof shadowTokens[number]

/** Resolve the same color aliases used by the CSS for a selected product theme. */
export function resolveShadow(token: ShadowToken, modes: ColorModes = {}) {
  return token.value.replace(/var\((--ads-color-[a-z0-9-]+)\)/g, (_, css: string) => {
    const colorToken = colorTokens.find((color) => color.css === css)
    if (!colorToken) throw new Error(`Unknown shadow color: ${css}`)
    const { value } = resolveColor(colorToken, modes)
    return `color(srgb ${value.components.join(' ')} / ${value.alpha})`
  })
}
